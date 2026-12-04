import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import {
  sendTelegramMessage,
  formatOrderNotification,
  miniAppKeyboard,
  sendOrderCreatedToCustomer,
} from "@/lib/telegram";
import { buildClickUrl } from "@/lib/click";
import { buildPaymeUrl } from "@/lib/payme";

const itemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().min(1),
  priceAtOrder: z.number().int().min(0),
});

const schema = z.object({
  branchId: z.string(),
  deliveryType: z.enum(["DELIVERY", "PICKUP"]),
  deliveryAddress: z.string().optional().nullable(),
  paymentMethod: z.enum(["CLICK", "PAYME", "CARD", "CASH"]),
  promoCodeId: z.string().optional().nullable(),
  note: z.string().max(500).optional().nullable(),
  items: z.array(itemSchema).min(1),
});

// GET — user's own orders
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: { product: { select: { nameUz: true, imageUrl: true } } },
      },
      branch: { select: { nameUz: true } },
    },
  });

  return NextResponse.json(orders);
}

// POST — create order
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Noto'g'ri ma'lumotlar" }, { status: 400 });
  }

  if (body.deliveryType === "DELIVERY" && !body.deliveryAddress?.trim()) {
    return NextResponse.json({ error: "Yetkazish manzilini kiriting" }, { status: 400 });
  }

  const branch = await prisma.branch.findUnique({ where: { id: body.branchId } });
  if (!branch || !branch.isActive) {
    return NextResponse.json({ error: "Filial topilmadi" }, { status: 404 });
  }

  // Validate promo code
  let discountAmount = 0;
  if (body.promoCodeId) {
    const promo = await prisma.promoCode.findUnique({ where: { id: body.promoCodeId, isActive: true } });
    if (!promo) {
      return NextResponse.json({ error: "Promokod yaroqsiz" }, { status: 400 });
    }
    const subtotal = body.items.reduce((s, i) => s + i.priceAtOrder * i.quantity, 0);
    discountAmount =
      promo.discountType === "PERCENT"
        ? Math.round((subtotal * promo.discountValue) / 100)
        : Math.round(promo.discountValue);
    discountAmount = Math.min(discountAmount, subtotal);
  }

  const subtotal = body.items.reduce((s, i) => s + i.priceAtOrder * i.quantity, 0);
  const totalAmount = Math.max(0, subtotal - discountAmount);

  const order = await prisma.$transaction(async (tx) => {
    const o = await tx.order.create({
      data: {
        userId: session.user.id,
        branchId: body.branchId,
        deliveryType: body.deliveryType,
        deliveryAddress: body.deliveryAddress ?? null,
        paymentMethod: body.paymentMethod,
        promoCodeId: body.promoCodeId ?? null,
        subtotal,
        discountAmount,
        totalAmount,
        note: body.note ?? null,
        items: {
          create: body.items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            priceAtOrder: i.priceAtOrder,
          })),
        },
        statusHistory: { create: { status: "PENDING" } },
        payment: {
          create: { method: body.paymentMethod, amount: totalAmount },
        },
      },
    });

    if (body.promoCodeId) {
      await tx.promoCode.update({
        where: { id: body.promoCodeId },
        data: { usedCount: { increment: 1 } },
      });
    }

    return o;
  });

  // Fetch branch/user for richer Telegram message (non-blocking)
  const [branchInfo, userInfo] = await Promise.all([
    prisma.branch.findUnique({ where: { id: body.branchId }, select: { nameUz: true } }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, phone: true, telegramId: true },
    }),
  ]);

  await sendTelegramMessage(
    formatOrderNotification({
      id:            order.id,
      totalAmount:   order.totalAmount,
      deliveryType:  order.deliveryType,
      paymentMethod: order.paymentMethod,
      note:          order.note,
      branchNameUz:  branchInfo?.nameUz,
      customerName:  userInfo?.name,
      customerPhone: userInfo?.phone,
    }),
    miniAppKeyboard()
  );

  // DM the customer personally if they have a linked Telegram account
  if (userInfo?.telegramId) {
    await sendOrderCreatedToCustomer(userInfo.telegramId, {
      id: order.id,
      totalAmount: order.totalAmount,
      branchNameUz: branchInfo?.nameUz,
    });
  }

  // Build payment redirect URL for online methods
  const baseUrl = (process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const returnUrl = `${baseUrl}/orders/${order.id}`;
  let paymentUrl: string | null = null;

  if (body.paymentMethod === "CLICK" && process.env.CLICK_SERVICE_ID) {
    paymentUrl = buildClickUrl(order.id, order.totalAmount, returnUrl);
  } else if (body.paymentMethod === "PAYME" && process.env.PAYME_MERCHANT_ID) {
    paymentUrl = buildPaymeUrl(order.id, order.totalAmount, returnUrl);
  }

  return NextResponse.json({ orderId: order.id, paymentUrl }, { status: 201 });
}
