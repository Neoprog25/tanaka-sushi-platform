import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();
  const subtotal = Number(searchParams.get("subtotal") ?? "0");

  if (!code) {
    return NextResponse.json({ error: "Promokod kiritilmagan" }, { status: 400 });
  }

  const promo = await prisma.promoCode.findUnique({ where: { code } });

  if (!promo || !promo.isActive) {
    return NextResponse.json({ error: "Promokod topilmadi yoki faol emas" }, { status: 404 });
  }

  const now = new Date();
  if (promo.expiresAt && promo.expiresAt < now) {
    return NextResponse.json({ error: "Promokod muddati tugagan" }, { status: 400 });
  }
  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    return NextResponse.json({ error: "Promokod limitdan foydalanilgan" }, { status: 400 });
  }
  if (promo.minOrderAmount !== null && subtotal < promo.minOrderAmount) {
    return NextResponse.json(
      { error: `Minimal buyurtma summasi: ${promo.minOrderAmount.toLocaleString()} so'm` },
      { status: 400 }
    );
  }

  const discountAmount =
    promo.discountType === "PERCENT"
      ? Math.round((subtotal * promo.discountValue) / 100)
      : Math.round(promo.discountValue);

  return NextResponse.json({
    ok: true,
    promoCodeId: promo.id,
    discountType: promo.discountType,
    discountValue: promo.discountValue,
    discountAmount: Math.min(discountAmount, subtotal),
  });
}
