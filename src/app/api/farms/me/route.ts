import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// GET /api/farms/me — farmer's own farm + products (dashboard data)
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "FARMER") {
    return NextResponse.json({ error: "Farmer only" }, { status: 403 });
  }
  const farm = await prisma.farm.findUnique({
    where: { ownerId: session.userId },
    include: { products: true, verificationRequest: true, certifications: false },
  });
  return NextResponse.json({ farm });
}

// PATCH /api/farms/me — update farm profile (FR-3)
export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "FARMER") {
    return NextResponse.json({ error: "Farmer only" }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const data = {
    ...(typeof body.name === "string" ? { name: body.name } : {}),
    ...(typeof body.description === "string" ? { description: body.description } : {}),
    ...(typeof body.story === "string" ? { story: body.story } : {}),
    ...(typeof body.region === "string" ? { region: body.region } : {}),
    ...(typeof body.latitude === "number" ? { latitude: body.latitude } : {}),
    ...(typeof body.longitude === "number" ? { longitude: body.longitude } : {}),
    ...(Array.isArray(body.methods) ? { methods: body.methods as string[] } : {}),
  };

  const farm = await prisma.farm.upsert({
    where: { ownerId: session.userId },
    update: data,
    create: { ownerId: session.userId, name: (data.name as string) ?? "My Farm", ...data },
  });
  return NextResponse.json(farm);
}
