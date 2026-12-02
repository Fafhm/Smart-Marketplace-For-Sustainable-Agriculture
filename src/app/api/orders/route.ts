import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { orderSchema, estimateCo2SavedKg } from "@/lib/validation";
// GET /api/orders — buyer sees own orders; farmer sees orders containing their products
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.role === "FARMER") {
    const orders = await prisma.order.findMany({
      where: { items: { some: { product: { farm: { ownerId: session.userId } } } } },
      include: { items: { include: { product: true } }, buyer: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  }

  const orders = await prisma.order.findMany({
    where: { buyerId: session.userId },
    include: { items: { include: { product: { include: { farm: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

// POST /api/orders — checkout (FR-14..FR-17)
// MVP: payment is mocked with a placeholder ref; wire Stripe/PSP in payment step.
export async function POST(req: Request) {
  const session = await requireRole("BUYER", "FARMER", "ADMIN");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { items, deliveryMethod, shippingAddress } = parsed.data;

  if (deliveryMethod === "DELIVERY" && !shippingAddress) {
    return NextResponse.json({ error: "Shipping address required for delivery" }, { status: 400 });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) }, status: "ACTIVE" },
  });
  if (products.length !== items.length) {
    return NextResponse.json({ error: "One or more products unavailable" }, { status: 400 });
  }

  // Stock check (FR-5)
  for (const item of items) {
    const p = products.find((p) => p.id === item.productId)!;
    if (p.stockQty < item.quantity) {
      return NextResponse.json({ error: `Insufficient stock for ${p.name}` }, { status: 400 });
    }
  }

  const subtotal = items.reduce((sum, i) => {
    const p = products.find((p) => p.id === i.productId)!;
    return sum + Number(p.price) * i.quantity;
  }, 0);
  const shippingCost = deliveryMethod === "DELIVERY" ? 5 : 0;
  const total = subtotal + shippingCost;

  const co2SavedKg = estimateCo2SavedKg(
    items.map((i) => {
      const p = products.find((p) => p.id === i.productId)!;
      return { category: p.category, quantity: i.quantity, unit: p.unit };
    })
  );

  const order = await prisma.$transaction(async (tx) => {
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stockQty: { decrement: item.quantity } },
      });
    }
    const created = await tx.order.create({
      data: {
        buyerId: session.userId,
        deliveryMethod,
        shippingAddress,
        subtotal,
        shippingCost,
        total,
        co2SavedKg,
        paymentRef: `mock_${Date.now()}`, // replace with PSP charge ref
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPrice: products.find((p) => p.id === i.productId)!.price,
          })),
        },
      },
      include: { items: { include: { product: { include: { farm: true } } } } },
    });

    // Notify each affected farmer (FR-25, minimal in-app version)
    const farmerIds = [
      ...new Set(created.items.map((i) => i.product.farm.ownerId)),
    ];
    for (const userId of farmerIds) {
      await tx.notification.create({
        data: { userId, type: "order_placed", payload: { orderId: created.id } },
      });
    }
    return created;
  });

  return NextResponse.json(order, { status: 201 });
}

// PATCH /api/orders — farmer/admin updates order status (FR-18, FR-20)
export async function PATCH(req: Request) {
  const session = await requireRole("FARMER", "ADMIN");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as
    | { orderId?: string; status?: string }
    | null;
  const allowed = ["CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "DISPUTED"];
  if (!body?.orderId || !body.status || !allowed.includes(body.status)) {
    return NextResponse.json({ error: "orderId and valid status required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: body.orderId },
    include: { items: { include: { product: { include: { farm: true } } } } },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (session.role === "FARMER") {
    const owns = order.items.some((i) => i.product.farm.ownerId === session.userId);
    if (!owns) return NextResponse.json({ error: "Not your order" }, { status: 403 });
  }

  const updated = await prisma.order.update({
    where: { id: body.orderId },
    data: { status: body.status as never },
  });

  await prisma.notification.create({
    data: { userId: order.buyerId, type: `order_${body.status.toLowerCase()}`, payload: { orderId: order.id } },
  });

  return NextResponse.json(updated);
}
