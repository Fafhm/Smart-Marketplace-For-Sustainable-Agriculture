import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

// Admin dashboard data (FR-26, FR-27): pending listings, verification
// requests, and platform metrics.
export async function GET() {
  const session = await requireRole("ADMIN");
  if (!session) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const [pendingListings, verificationRequests, userCount, orderCount, gmv] =
    await Promise.all([
      prisma.product.findMany({
        where: { status: "PENDING_APPROVAL" },
        include: { farm: { select: { name: true } } },
      }),
      prisma.verificationRequest.findMany({
        where: { status: "PENDING" },
        include: { farm: { select: { name: true, ownerId: true } } },
      }),
      prisma.user.count(),
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
    ]);

  return NextResponse.json({
    pendingListings,
    verificationRequests,
    metrics: {
      userCount,
      orderCount,
      gmv: gmv._sum.total ?? 0,
    },
  });
}

// POST — admin moderation actions
// { action: "approve_listing" | "flag_listing" | "verify_farm" | "reject_farm", targetId }
export async function POST(req: Request) {
  const session = await requireRole("ADMIN");
  if (!session) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as
    | { action?: string; targetId?: string }
    | null;
  if (!body?.action || !body.targetId) {
    return NextResponse.json({ error: "action and targetId required" }, { status: 400 });
  }

  switch (body.action) {
    case "approve_listing":
      await prisma.product.update({ where: { id: body.targetId }, data: { status: "ACTIVE" } });
      break;
    case "flag_listing":
      await prisma.product.update({ where: { id: body.targetId }, data: { status: "FLAGGED" } });
      break;
    case "verify_farm":
      await prisma.$transaction([
        prisma.farm.update({ where: { id: body.targetId }, data: { isVerified: true } }),
        prisma.verificationRequest.updateMany({
          where: { farmId: body.targetId },
          data: { status: "APPROVED", reviewedBy: session.userId, reviewedAt: new Date() },
        }),
      ]);
      break;
    case "reject_farm":
      await prisma.verificationRequest.updateMany({
        where: { farmId: body.targetId },
        data: { status: "REJECTED", reviewedBy: session.userId, reviewedAt: new Date() },
      });
      break;
    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
