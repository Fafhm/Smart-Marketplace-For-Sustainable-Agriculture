import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/products — public catalog with search + filters (FR-10..FR-12)
// Query params: q, category, tag, region, minPrice, maxPrice, page
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const tag = searchParams.get("tag") ?? undefined;
  const region = searchParams.get("region") ?? undefined;
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const take = 20;

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
      ...(category ? { category } : {}),
      ...(tag ? { sustainabilityTags: { has: tag } } : {}),
      ...(region ? { farm: { region: { contains: region, mode: "insensitive" } } } : {}),
      ...(minPrice || maxPrice
        ? { price: { ...(minPrice ? { gte: Number(minPrice) } : {}), ...(maxPrice ? { lte: Number(maxPrice) } : {}) } }
        : {}),
    },
    include: { farm: { select: { name: true, region: true, isVerified: true } } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * take,
    take,
  });

  return NextResponse.json({ products, page });
}

// POST /api/products — farmer creates a listing (FR-5..FR-8)
import { requireRole } from "@/lib/auth";
import { productSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await requireRole("FARMER");
  if (!session) return NextResponse.json({ error: "Farmer only" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const farm = await prisma.farm.findUnique({ where: { ownerId: session.userId } });
  if (!farm) return NextResponse.json({ error: "No farm profile" }, { status: 400 });

  const product = await prisma.product.create({
    data: {
      farmId: farm.id,
      ...parsed.data,
      harvestDate: parsed.data.harvestDate ? new Date(parsed.data.harvestDate) : null,
      status: "PENDING_APPROVAL", // light moderation (FR-9)
    },
  });
  return NextResponse.json(product, { status: 201 });
}
