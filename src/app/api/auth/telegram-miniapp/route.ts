import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyTelegramInitData } from "@/lib/telegram-auth";

/**
 * Verify Telegram Mini App `initData` and find-or-create the user.
 *
 * NOTE: the actual NextAuth session is established by the client calling
 * signIn("telegram-miniapp", { initData }) — a NextAuth JWT session cannot be
 * safely minted from an arbitrary route in v4. This endpoint validates the
 * payload (same HMAC) and returns the app user, e.g. for diagnostics.
 */
export async function POST(req: Request) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return NextResponse.json({ error: "Telegram not configured" }, { status: 500 });
  }

  let initData: string | undefined;
  try {
    ({ initData } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  if (!initData) {
    return NextResponse.json({ error: "initData required" }, { status: 400 });
  }

  const { valid, user: tgUser } = verifyTelegramInitData(initData, botToken);
  if (!valid || !tgUser?.id) {
    return NextResponse.json({ error: "Invalid initData" }, { status: 401 });
  }

  const telegramId = String(tgUser.id);
  let user = await prisma.user.findUnique({
    where: { telegramId },
    select: { id: true, name: true, role: true, isActive: true },
  });

  if (!user) {
    const name =
      [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() ||
      tgUser.username ||
      "Telegram foydalanuvchi";
    user = await prisma.user.create({
      data: {
        telegramId,
        name,
        image: tgUser.photo_url || null,
        role: "CUSTOMER",
        isActive: true,
      },
      select: { id: true, name: true, role: true, isActive: true },
    });
  }

  if (!user.isActive) {
    return NextResponse.json({ error: "Account blocked" }, { status: 403 });
  }

  return NextResponse.json({ ok: true, user });
}
