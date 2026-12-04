import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();

  // Last 7 days array
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [revenueByDay, ordersByBranch, topProducts] = await Promise.all([
    // Revenue and order count per day for last 7 days
    Promise.all(
      days.map(async (day) => {
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        const [agg, count] = await Promise.all([
          prisma.order.aggregate({
            where: {
              createdAt: { gte: day, lt: nextDay },
              status: { not: "CANCELLED" },
            },
            _sum: { totalAmount: true },
          }),
          prisma.order.count({
            where: { createdAt: { gte: day, lt: nextDay } },
          }),
        ]);
        return {
          date: day.toISOString().slice(0, 10),
          revenue: agg._sum.totalAmount ?? 0,
          orders: count,
        };
      })
    ),

    // Orders and revenue by branch
    prisma.branch.findMany({
      where: { isActive: true },
      select: {
        id: true,
        nameUz: true,
        _count: { select: { orders: true } },
        orders: {
          select: { totalAmount: true },
          where: { status: { not: "CANCELLED" } },
        },
      },
      orderBy: { nameUz: "asc" },
    }).then((branches) =>
      branches.map((b) => ({
        id: b.id,
        nameUz: b.nameUz,
        orderCount: b._count.orders,
        revenue: b.orders.reduce((s, o) => s + o.totalAmount, 0),
      }))
    ),

    // Top 5 products
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }).then(async (groups) => {
      const ids = groups.map((g) => g.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: ids } },
        select: { id: true, nameUz: true, imageUrl: true, price: true },
      });
      return groups.map((g) => {
        const p = products.find((x) => x.id === g.productId);
        return { ...p, totalSold: g._sum.quantity ?? 0 };
      });
    }),
  ]);

  return NextResponse.json({ revenueByDay, ordersByBranch, topProducts });
}
