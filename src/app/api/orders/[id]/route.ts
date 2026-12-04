import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      branch: { select: { nameUz: true, address: true, phone: true } },
      items: {
        include: {
          product: { select: { nameUz: true, imageUrl: true } },
        },
      },
      statusHistory: { orderBy: { createdAt: "asc" } },
      payment: true,
    },
  });

  if (!order) return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });

  const isOwner = order.userId === session.user.id;
  const isStaff = session.user.role === "ADMIN" || session.user.role === "WORKER";
  if (!isOwner && !isStaff) {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
  }

  return NextResponse.json(order);
}
