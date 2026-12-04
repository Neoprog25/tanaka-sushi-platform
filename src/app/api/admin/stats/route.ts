import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    ordersToday,
    revenueToday,
    activeOrders,
    newUsersToday,
    totalProducts,
    totalOrders,
    ordersByStatus,
  ] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: todayStart }, status: { not: "CANCELLED" } },
      _sum: { totalAmount: true },
    }),
    prisma.order.count({
      where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING", "DELIVERING"] } },
    }),
    prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.product.count({ where: { isDeleted: false } }),
    prisma.order.count(),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  return NextResponse.json({
    ordersToday,
    revenueToday: revenueToday._sum.totalAmount ?? 0,
    activeOrders,
    newUsersToday,
    totalProducts,
    totalOrders,
    ordersByStatus: Object.fromEntries(
      ordersByStatus.map((r) => [r.status, r._count._all])
    ),
  });
}
