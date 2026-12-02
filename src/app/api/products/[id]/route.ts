import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { productSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      farm: { select: { name: true, region: true, isVerified: true, story: true, methods: true } },
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(product);
}

// PATCH — farmer updates own listing; ADMIN can moderate status (FR-8, FR-9)
export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const session = await requireRole("FARMER", "ADMIN");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id }, include: { farm: true } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (session.role === "FARMER") {
    if (product.farm.ownerId !== session.userId) {
      return NextResponse.json({ error: "Not your listing" }, { status: 403 });
    }
    // Farmers may not self-approve; status changes go through admin moderation
    const { status: _status, ...data } = parsed.data;
    const updated = await prisma.product.update({ where: { id }, data });
    return NextResponse.json(updated);
  }

  // Admin moderation: allow APPROVE/FLAG transitions
  const status = (body as { status?: string })?.status;
  const allowed = ["ACTIVE", "FLAGGED", "ARCHIVED", "SOLD_OUT"];
  if (status && !allowed.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const updated = await prisma.product.update({
    where: { id },
    data: { ...parsed.data, ...(status ? { status: status as never } : {}) },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const session = await requireRole("FARMER");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const product = await prisma.product.findUnique({ where: { id }, include: { farm: true } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (product.farm.ownerId !== session.userId) {
    return NextResponse.json({ error: "Not your listing" }, { status: 403 });
  }
  await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
  return NextResponse.json({ ok: true });
}
