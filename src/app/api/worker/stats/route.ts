import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import type { OrderStatus, Prisma } from "@prisma/client";

const ACTIVE: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERING"];

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "WORKER" && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const branchId = session.user.branchId;
  if (session.user.role === "WORKER" && !branchId) {
    return NextResponse.json({ error: "Worker has no branch assigned" }, { status: 400 });
  }

  // Workers are scoped to their branch; admins (no branch) see everything.
  const branchFilter: Prisma.OrderWhereInput = branchId ? { branchId } : {};

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const today = { gte: todayStart };

  const [ordersToday, activeOrders, deliveredToday, revenueAgg, recent] = await Promise.all([
    prisma.order.count({ where: { ...branchFilter, createdAt: today } }),
    prisma.order.count({ where: { ...branchFilter, status: { in: ACTIVE } } }),
    prisma.order.count({
      where: { ...branchFilter, status: "DELIVERED", createdAt: today },
    }),
    prisma.order.aggregate({
      where: { ...branchFilter, createdAt: today, status: { not: "CANCELLED" } },
      _sum: { totalAmount: true },
    }),
    prisma.order.findMany({
      where: branchFilter,
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        items: { include: { product: { select: { nameUz: true } } } },
        user: { select: { name: true, phone: true } },
      },
    }),
  ]);

  return NextResponse.json({
    ordersToday,
    activeOrders,
    deliveredToday,
    revenueToday: revenueAgg._sum.totalAmount ?? 0,
    recentOrders: recent,
  });
}
