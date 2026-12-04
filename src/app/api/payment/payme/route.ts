import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaymeAuth, PAYME_ERRORS } from "@/lib/payme";
import type { PaymeProviderData } from "@/lib/payme";
import { sendTelegramMessage } from "@/lib/telegram";

type PaymeError = typeof PAYME_ERRORS[keyof typeof PAYME_ERRORS];

function ok(id: unknown, result: unknown) {
  return NextResponse.json({ id, result });
}

function err(id: unknown, e: PaymeError) {
  return NextResponse.json({ id, error: { code: e.code, message: e.message } });
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  if (!verifyPaymeAuth(authHeader)) {
    return NextResponse.json(
      { id: null, error: { code: PAYME_ERRORS.AUTH_FAILED.code, message: PAYME_ERRORS.AUTH_FAILED.message } },
      { status: 401 }
    );
  }

  const body = await req.json();
  const { id: rpcId, method, params } = body as {
    id: unknown;
    method: string;
    params: Record<string, unknown>;
  };

  // ── CheckPerformTransaction ──────────────────────────────
  if (method === "CheckPerformTransaction") {
    const orderId = (params.account as Record<string, string>)?.order_id;
    const amount  = Number(params.amount);

    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
    if (!order) return err(rpcId, PAYME_ERRORS.ORDER_NOT_FOUND);

    const expectedTiyin = order.totalAmount * 100;
    if (amount !== expectedTiyin) return err(rpcId, PAYME_ERRORS.INVALID_AMOUNT);

    if (order.payment?.status === "PAID") return err(rpcId, PAYME_ERRORS.ORDER_ALREADY_PAID);

    return ok(rpcId, { allow: true });
  }

  // ── CreateTransaction ────────────────────────────────────
  if (method === "CreateTransaction") {
    const paymeTransId = String(params.id);
    const orderId      = (params.account as Record<string, string>)?.order_id;
    const amount       = Number(params.amount);
    const createTime   = Number(params.time);

    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
    if (!order) return err(rpcId, PAYME_ERRORS.ORDER_NOT_FOUND);

    const expectedTiyin = order.totalAmount * 100;
    if (amount !== expectedTiyin) return err(rpcId, PAYME_ERRORS.INVALID_AMOUNT);

    if (order.payment?.status === "PAID") return err(rpcId, PAYME_ERRORS.ORDER_ALREADY_PAID);

    // Idempotency: if same transaction already exists, return its state
    if (order.payment?.transactionId === paymeTransId) {
      const d = order.payment.providerData as unknown as PaymeProviderData;
      return ok(rpcId, {
        create_time:  d.createTime,
        transaction:  paymeTransId,
        state:        d.state,
      });
    }

    // New transaction: check another active transaction doesn't exist
    if (order.payment?.transactionId && order.payment.transactionId !== paymeTransId) {
      return err(rpcId, PAYME_ERRORS.ORDER_ALREADY_PAID);
    }

    const providerData: PaymeProviderData = {
      provider:    "payme",
      paymeTransId,
      state:       1,
      createTime,
      performTime: 0,
      cancelTime:  0,
      reason:      null,
    };

    if (order.payment) {
      await prisma.payment.update({
        where: { id: order.payment.id },
        data: {
          transactionId: paymeTransId,
          providerData:  providerData as object,
          status:        "PENDING",
        },
      });
    }

    return ok(rpcId, { create_time: createTime, transaction: paymeTransId, state: 1 });
  }

  // ── PerformTransaction ───────────────────────────────────
  if (method === "PerformTransaction") {
    const paymeTransId = String(params.id);

    const payment = await prisma.payment.findFirst({ where: { transactionId: paymeTransId } });
    if (!payment) return err(rpcId, PAYME_ERRORS.TRANS_NOT_FOUND);

    const d = payment.providerData as unknown as PaymeProviderData;
    if (!d) return err(rpcId, PAYME_ERRORS.TRANS_NOT_FOUND);

    // Already performed
    if (d.state === 2) {
      return ok(rpcId, { transaction: paymeTransId, perform_time: d.performTime, state: 2 });
    }

    if (d.state !== 1) return err(rpcId, PAYME_ERRORS.TRANS_CANCELLED);

    const performTime = Date.now();
    const updated: PaymeProviderData = { ...d, state: 2, performTime };

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: "PAID", providerData: updated as object },
      }),
    ]);

    // Notify Telegram
    await sendTelegramMessage(
      `💳 <b>Payme orqali to'lov qabul qilindi</b>\n` +
      `🆔 Buyurtma: <code>${payment.orderId.slice(-6).toUpperCase()}</code>\n` +
      `💰 Summa: ${payment.amount.toLocaleString()} so'm`
    );

    return ok(rpcId, { transaction: paymeTransId, perform_time: performTime, state: 2 });
  }

  // ── CancelTransaction ────────────────────────────────────
  if (method === "CancelTransaction") {
    const paymeTransId = String(params.id);
    const reason       = Number(params.reason ?? 1);

    const payment = await prisma.payment.findFirst({ where: { transactionId: paymeTransId } });
    if (!payment) return err(rpcId, PAYME_ERRORS.TRANS_NOT_FOUND);

    const d = payment.providerData as unknown as PaymeProviderData;
    if (!d) return err(rpcId, PAYME_ERRORS.TRANS_NOT_FOUND);

    // Already cancelled
    if (d.state === -1 || d.state === -2) {
      return ok(rpcId, { transaction: paymeTransId, cancel_time: d.cancelTime, state: d.state });
    }

    // If already performed → state -2 (refund)
    const newState: -1 | -2 = d.state === 2 ? -2 : -1;

    // Prevent cancellation if order is beyond CONFIRMED (state -2 case is a refund, always allowed)
    if (newState === -1) {
      const order = await prisma.order.findUnique({ where: { id: payment.orderId }, select: { status: true } });
      if (order && ["PREPARING", "DELIVERING", "DELIVERED"].includes(order.status)) {
        return err(rpcId, PAYME_ERRORS.UNABLE_TO_CANCEL);
      }
    }

    const cancelTime = Date.now();
    const updated: PaymeProviderData = { ...d, state: newState, cancelTime, reason };

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status:       newState === -2 ? "REFUNDED" : "CANCELLED",
        providerData: updated as object,
      },
    });

    return ok(rpcId, { transaction: paymeTransId, cancel_time: cancelTime, state: newState });
  }

  // ── CheckTransaction ─────────────────────────────────────
  if (method === "CheckTransaction") {
    const paymeTransId = String(params.id);

    const payment = await prisma.payment.findFirst({ where: { transactionId: paymeTransId } });
    if (!payment) return err(rpcId, PAYME_ERRORS.TRANS_NOT_FOUND);

    const d = payment.providerData as unknown as PaymeProviderData;
    if (!d) return err(rpcId, PAYME_ERRORS.TRANS_NOT_FOUND);

    return ok(rpcId, {
      create_time:  d.createTime,
      perform_time: d.performTime,
      cancel_time:  d.cancelTime,
      transaction:  paymeTransId,
      state:        d.state,
      reason:       d.reason ?? null,
    });
  }

  // ── GetStatement ─────────────────────────────────────────
  if (method === "GetStatement") {
    const from = Number(params.from);
    const to   = Number(params.to);

    const payments = await prisma.payment.findMany({
      where: {
        method:    "PAYME",
        createdAt: { gte: new Date(from), lte: new Date(to) },
        NOT: { transactionId: null },
      },
      orderBy: { createdAt: "asc" },
    });

    const transactions = payments.map((p) => {
      const d = (p.providerData as unknown as PaymeProviderData) ?? {};
      return {
        id:          p.transactionId,
        time:        d.createTime ?? p.createdAt.getTime(),
        amount:      p.amount * 100,
        account:     { order_id: p.orderId },
        create_time: d.createTime ?? p.createdAt.getTime(),
        perform_time:d.performTime ?? 0,
        cancel_time: d.cancelTime ?? 0,
        transaction: p.transactionId,
        state:       d.state ?? 1,
        reason:      d.reason ?? null,
      };
    });

    return ok(rpcId, { transactions });
  }

  return err(rpcId, PAYME_ERRORS.METHOD_NOT_FOUND);
}
