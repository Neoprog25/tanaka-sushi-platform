export function verifyPaymeAuth(authHeader: string | null): boolean {
  if (!authHeader?.startsWith("Basic ")) return false;
  const decoded = Buffer.from(authHeader.slice(6), "base64").toString("utf-8");
  const colon = decoded.indexOf(":");
  const key = decoded.slice(colon + 1);
  const secretKey = process.env.PAYME_SECRET_KEY ?? "";
  const testKey   = process.env.PAYME_TEST_KEY ?? "";
  return (!!secretKey && key === secretKey) || (!!testKey && key === testKey);
}

export function buildPaymeUrl(orderId: string, amountSom: number, returnUrl: string): string {
  const merchantId = process.env.PAYME_MERCHANT_ID ?? "";
  const amountTiyin = amountSom * 100;
  const params = `m=${merchantId};ac.order_id=${orderId};a=${amountTiyin};c=${encodeURIComponent(returnUrl)}`;
  return `https://checkout.paycom.uz/${Buffer.from(params).toString("base64")}`;
}

export const PAYME_ERRORS = {
  AUTH_FAILED:        { code: -32504, message: { ru: "Ошибка авторизации", uz: "Autentifikatsiya xatosi", en: "Authorization failed" } },
  INVALID_AMOUNT:     { code: -31001, message: { ru: "Неверная сумма",     uz: "Noto'g'ri summa",       en: "Invalid amount" } },
  ORDER_NOT_FOUND:    { code: -31050, message: { ru: "Заказ не найден",    uz: "Buyurtma topilmadi",    en: "Order not found" } },
  ORDER_ALREADY_PAID: { code: -31099, message: { ru: "Уже оплачено",       uz: "Allaqachon to'langan",  en: "Already paid" } },
  TRANS_NOT_FOUND:    { code: -31003, message: { ru: "Транзакция не найдена", uz: "Tranzaksiya topilmadi", en: "Transaction not found" } },
  TRANS_CANCELLED:    { code: -31008, message: { ru: "Транзакция отменена",   uz: "Tranzaksiya bekor qilingan", en: "Transaction cancelled" } },
  UNABLE_TO_CANCEL:   { code: -31007, message: { ru: "Невозможно отменить",   uz: "Bekor qilib bo'lmaydi",      en: "Unable to cancel" } },
  METHOD_NOT_FOUND:   { code: -32601, message: { ru: "Метод не найден",        uz: "Metod topilmadi",             en: "Method not found" } },
} as const;

export interface PaymeProviderData {
  provider: "payme";
  paymeTransId: string;
  state: 1 | 2 | -1 | -2;
  createTime: number;
  performTime: number;
  cancelTime: number;
  reason: number | null;
}
