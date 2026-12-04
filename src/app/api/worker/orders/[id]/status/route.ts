import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { sendSSEEvent } from "@/lib/sse";
import { sendTelegramMessage, formatStatusNotification, sendOrderStatusToCustomer } from "@/lib/telegram";
import type { OrderStatus } from "@prisma/client";

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING:    ["CONFIRMED", "CANCELLED"],
  CONFIRMED:  ["PREPARING", "CANCELLED"],
  PREPARING:  ["DELIVERING"],
  DELIVERING: ["DELIVERED"],
  DELIVERED:  [],
  CANCELLED:  [],
};

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "DELIVERING", "DELIVERED", "CANCELLED"]),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "WORKER" && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: { status: OrderStatus };
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      status: true,
      branchId: true,
      totalAmount: true,
      user: { select: { telegramId: true } },
    },
  });

  if (!order) return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });

  if (session.user.role === "WORKER" && order.branchId !== session.user.branchId) {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
  }

  const allowed = TRANSITIONS[order.status];
  if (!allowed.includes(body.status)) {
    return NextResponse.json(
      { error: `${order.status} dan ${body.status} ga o'tish mumkin emas` },
      { status: 422 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const o = await tx.order.update({
      where: { id: params.id },
      data:  { status: body.status },
    });
    await tx.orderStatusHistory.create({
      data: { orderId: params.id, status: body.status },
    });
    return o;
  });

  // Push real-time update to the customer
  sendSSEEvent(params.id, { type: "status", status: body.status });

  // Notify the admin group (non-blocking)
  sendTelegramMessage(
    formatStatusNotification(params.id, body.status, order.totalAmount)
  );

  // Notify the customer personally if they have a linked Telegram account
  if (order.user?.telegramId) {
    sendOrderStatusToCustomer(order.user.telegramId, { id: order.id }, body.status);
  }

  return NextResponse.json({ status: updated.status });
}
