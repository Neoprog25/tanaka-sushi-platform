import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyClickSign } from "@/lib/click";
import { sendTelegramMessage } from "@/lib/telegram";

// Click sends application/x-www-form-urlencoded POST to this endpoint
// action=0 → prepare, action=1 → complete
export async function POST(req: NextRequest) {
  const form = await req.formData();

  const clickTransId     = String(form.get("click_trans_id") ?? "");
  const serviceId        = String(form.get("service_id") ?? "");
  const clickPaydocId    = String(form.get("click_paydoc_id") ?? "");
  const merchantTransId  = String(form.get("merchant_trans_id") ?? ""); // our orderId
  const merchantPrepareId= String(form.get("merchant_prepare_id") ?? "");
  const amount           = String(form.get("amount") ?? "");
  const action           = String(form.get("action") ?? "");
  const error            = Number(form.get("error") ?? "0");
  const signTime         = String(form.get("sign_time") ?? "");
  const signString       = String(form.get("sign_string") ?? "");

  // Verify signature
  const valid = verifyClickSign({
    clickTransId, serviceId, merchantTransId, merchantPrepareId: action === "1" ? merchantPrepareId : undefined,
    amount, action, signTime, signString,
  });

  if (!valid) {
    return NextResponse.json({
      click_trans_id:    Number(clickTransId),
      merchant_trans_id: merchantTransId,
      error:             -8,
      error_note:        "Invalid sign",
    });
  }

  // Find the order
  const order = await prisma.order.findUnique({
    where: { id: merchantTransId },
    include: { payment: true },
  });

  if (!order) {
    return NextResponse.json({
      click_trans_id:    Number(clickTransId),
      merchant_trans_id: merchantTransId,
      error:             -1,
      error_note:        "Order not found",
    });
  }

  const amountSom = parseFloat(amount);
  if (Math.abs(amountSom - order.totalAmount) > 0.01) {
    return NextResponse.json({
      click_trans_id:    Number(clickTransId),
      merchant_trans_id: merchantTransId,
      error:             -2,
      error_note:        "Incorrect amount",
    });
  }

  // — PREPARE (action=0) —
  if (action === "0") {
    // Check not already paid
    if (order.payment?.status === "PAID") {
      return NextResponse.json({
        click_trans_id:    Number(clickTransId),
        merchant_trans_id: merchantTransId,
        merchant_prepare_id: order.payment.id,
        error:             -4,
        error_note:        "Already paid",
      });
    }

    // Store the Click transaction info
    if (order.payment) {
      await prisma.payment.update({
        where: { id: order.payment.id },
        data: {
          transactionId: clickTransId,
          providerData: {
            provider:     "click",
            clickTransId,
            clickPaydocId,
            state:        "prepare",
          },
        },
      });
    }

    return NextResponse.json({
      click_trans_id:    Number(clickTransId),
      merchant_trans_id: merchantTransId,
      merchant_prepare_id: order.payment?.id ?? order.id,
      error:             0,
      error_note:        "Success",
    });
  }

  // — COMPLETE (action=1) —
  if (action === "1") {
    // Click notifies failure
    if (error < 0) {
      if (order.payment) {
        await prisma.payment.update({
          where: { id: order.payment.id },
          data: { status: "FAILED" },
        });
      }
      return NextResponse.json({
        click_trans_id:    Number(clickTransId),
        merchant_trans_id: merchantTransId,
        merchant_confirm_id: order.payment?.id ?? order.id,
        error:             error,
        error_note:        "Payment failed",
      });
    }

    if (order.payment?.status === "PAID") {
      return NextResponse.json({
        click_trans_id:    Number(clickTransId),
        merchant_trans_id: merchantTransId,
        merchant_confirm_id: order.payment.id,
        error:             -4,
        error_note:        "Already paid",
      });
    }

    // Mark payment as PAID
    await prisma.$transaction([
      prisma.payment.update({
        where: { orderId: order.id },
        data: {
          status:        "PAID",
          transactionId: clickTransId,
          providerData: {
            provider:     "click",
            clickTransId,
            clickPaydocId,
            state:        "complete",
          },
        },
      }),
    ]);

    // Notify Telegram that payment was received
    await sendTelegramMessage(
      `💳 <b>Click orqali to'lov qabul qilindi</b>\n` +
      `🆔 Buyurtma: <code>${order.id.slice(-6).toUpperCase()}</code>\n` +
      `💰 Summa: ${order.totalAmount.toLocaleString()} so'm`
    );

    return NextResponse.json({
      click_trans_id:    Number(clickTransId),
      merchant_trans_id: merchantTransId,
      merchant_confirm_id: order.payment?.id ?? order.id,
      error:             0,
      error_note:        "Success",
    });
  }

  return NextResponse.json({
    click_trans_id:    Number(clickTransId),
    merchant_trans_id: merchantTransId,
    error:             -3,
    error_note:        "Action not found",
  });
}
