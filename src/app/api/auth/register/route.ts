import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { Role } from "@prisma/client";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { email, password, name, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      email,
      name,
      role: role as Role,
      passwordHash: await bcrypt.hash(password, 10),
      // Farmers get a farm shell so they can complete their profile (FR-3)
      ...(role === "FARMER" ? { farm: { create: { name: `${name}'s Farm` } } } : {}),
    },
  });

  await createSession({ userId: user.id, email: user.email, role: user.role });
  return NextResponse.json({ id: user.id, role: user.role }, { status: 201 });
}
