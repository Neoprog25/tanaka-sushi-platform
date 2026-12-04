import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { sendSSEEvent } from "@/lib/sse";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    select: { userId: true, status: true },
  });

  if (!order) return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });
  if (order.userId !== session.user.id) {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
  }
  if (order.status !== "PENDING") {
    return NextResponse.json(
      { error: "Faqat kutilayotgan buyurtmani bekor qilish mumkin" },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.order.update({
      where: { id: params.id },
      data: { status: "CANCELLED" },
    }),
    prisma.orderStatusHistory.create({
      data: { orderId: params.id, status: "CANCELLED", note: "Mijoz tomonidan bekor qilindi" },
    }),
    prisma.payment.updateMany({
      where: { orderId: params.id, status: "PENDING" },
      data: { status: "CANCELLED" },
    }),
  ]);

  sendSSEEvent(params.id, { type: "status", status: "CANCELLED" });

  return NextResponse.json({ ok: true });
}
