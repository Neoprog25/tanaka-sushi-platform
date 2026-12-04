const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID   = process.env.TELEGRAM_CHAT_ID;
const MINI_APP_URL =
  process.env.TELEGRAM_MINI_APP_URL || "";

export async function sendTelegramMessage(text: string, replyMarkup?: object) {
  if (!BOT_TOKEN || !CHAT_ID) return;

  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: "HTML",
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      }),
    });
  } catch {
    // Never throw — telegram is non-critical
  }
}

/** Inline keyboard that opens the Mini App. */
export function miniAppKeyboard() {
  return { inline_keyboard: [[{ text: "📱 Ilovani ochish", url: MINI_APP_URL }]] };
}

/** Send a personal message to a specific Telegram user (by their telegramId). */
async function sendTelegramTo(chatId: string, text: string, replyMarkup?: object) {
  if (!BOT_TOKEN) return;
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      }),
    });
  } catch {
    // Non-critical
  }
}

const CUSTOMER_STATUS_MESSAGE: Record<string, (code: string) => string> = {
  CONFIRMED: (c) =>
    `✅ Buyurtma #${c} qabul qilindi!\n🍣 Tayyorlanishi boshlandi.\n⏱ Taxminiy vaqt: 20-30 daqiqa`,
  PREPARING: (c) =>
    `👨‍🍳 Buyurtma #${c} tayyorlanmoqda!\n⏱ Tez orada tayyor bo'ladi`,
  DELIVERING: (c) =>
    `🚗 Buyurtma #${c} yo'lda!\n📍 Kuryer sizga yaqinlashmoqda`,
  DELIVERED: (c) =>
    `✅ Buyurtma #${c} yetkazildi!\n😋 Xayrli ishtaha!\n⭐ Tanaka Sushi Roll ni tanlaganingiz uchun rahmat!`,
  CANCELLED: (c) =>
    `❌ Buyurtma #${c} bekor qilindi.\n📞 Savollar uchun: +998 XX XXX XX XX`,
};

/** DM the customer when their order's status changes. */
export async function sendOrderStatusToCustomer(
  telegramId: string,
  order: { id: string },
  newStatus: string
) {
  const build = CUSTOMER_STATUS_MESSAGE[newStatus];
  if (!build) return;
  await sendTelegramTo(telegramId, build(order.id.slice(-6).toUpperCase()));
}

/** DM the customer when their order is first created, with a Mini App track button. */
export async function sendOrderCreatedToCustomer(
  telegramId: string,
  order: { id: string; totalAmount: number; branchNameUz?: string | null }
) {
  const code = order.id.slice(-6).toUpperCase();
  const text = [
    `🎉 Buyurtma #${code} qabul qilindi!`,
    `💰 Summa: ${order.totalAmount.toLocaleString()} so'm`,
    order.branchNameUz ? `📍 Filial: ${order.branchNameUz}` : "",
    `⏱ Holat kuzatish: ${MINI_APP_URL}`,
  ]
    .filter(Boolean)
    .join("\n");

  // startapp deep-links the Mini App to this order's tracking page.
  await sendTelegramTo(telegramId, text, {
    inline_keyboard: [[{ text: "📱 Buyurtmani kuzatish", url: `${MINI_APP_URL}?startapp=${order.id}` }]],
  });
}

export function formatOrderNotification(order: {
  id: string;
  totalAmount: number;
  deliveryType: string;
  paymentMethod: string;
  note?: string | null;
  branchNameUz?: string;
  customerName?: string | null;
  customerPhone?: string | null;
}) {
  const lines = [
    `🍣 <b>Yangi buyurtma!</b>`,
    ``,
    `🆔 <b>ID:</b> <code>${order.id.slice(-6).toUpperCase()}</code>`,
    `💰 <b>Summa:</b> ${order.totalAmount.toLocaleString()} so'm`,
    `🚚 <b>Yetkazish:</b> ${order.deliveryType === "DELIVERY" ? "Yetkazib berish" : "O'zim olib ketaman"}`,
    `💳 <b>To'lov:</b> ${order.paymentMethod}`,
    order.branchNameUz ? `🏪 <b>Filial:</b> ${order.branchNameUz}` : "",
    order.customerName  ? `👤 <b>Mijoz:</b> ${order.customerName}` : "",
    order.customerPhone ? `📱 <b>Telefon:</b> ${order.customerPhone}` : "",
    order.note          ? `📝 <b>Izoh:</b> ${order.note}` : "",
  ];

  return lines.filter(Boolean).join("\n");
}

const STATUS_EMOJI: Record<string, string> = {
  CONFIRMED:  "✅",
  PREPARING:  "👨‍🍳",
  DELIVERING: "🛵",
  DELIVERED:  "🎉",
  CANCELLED:  "❌",
};

const STATUS_LABEL: Record<string, string> = {
  CONFIRMED:  "Tasdiqlandi",
  PREPARING:  "Tayyorlanmoqda",
  DELIVERING: "Yo'lda",
  DELIVERED:  "Yetkazildi",
  CANCELLED:  "Bekor qilindi",
};

export function formatStatusNotification(orderId: string, status: string, totalAmount: number) {
  const emoji = STATUS_EMOJI[status] ?? "🔄";
  const label = STATUS_LABEL[status] ?? status;
  return (
    `${emoji} <b>Buyurtma holati o'zgardi</b>\n` +
    `\n` +
    `🆔 <b>ID:</b> <code>${orderId.slice(-6).toUpperCase()}</code>\n` +
    `📦 <b>Holat:</b> ${label}\n` +
    `💰 <b>Summa:</b> ${totalAmount.toLocaleString()} so'm`
  );
}
