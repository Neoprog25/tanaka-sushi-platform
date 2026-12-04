import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import type { OrderStatus } from "@prisma/client";

const ACTIVE_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERING"];
const ALL_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERING", "DELIVERED", "CANCELLED"];

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "WORKER" && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const branchId = session.user.branchId;
  if (!branchId && session.user.role === "WORKER") {
    return NextResponse.json({ error: "Worker has no branch assigned" }, { status: 400 });
  }

  const { searchParams } = new URL(req.url);
  const tab = searchParams.get("tab"); // "active" | "done" | a specific status

  let statuses: OrderStatus[];
  if (tab === "done") {
    statuses = ["DELIVERED", "CANCELLED"];
  } else if (ALL_STATUSES.includes(tab as OrderStatus)) {
    statuses = [tab as OrderStatus];
  } else {
    statuses = ACTIVE_STATUSES;
  }

  const orders = await prisma.order.findMany({
    where: { ...(branchId ? { branchId } : {}), status: { in: statuses } },
    orderBy: { createdAt: "asc" },
    include: {
      items: {
        include: { product: { select: { nameUz: true, imageUrl: true } } },
      },
      user: { select: { name: true, phone: true, email: true } },
      payment: { select: { status: true, method: true } },
    },
  });

  return NextResponse.json(orders);
}
