import { createHash } from "crypto";

export function verifyClickSign({
  clickTransId,
  serviceId,
  merchantTransId,
  merchantPrepareId,
  amount,
  action,
  signTime,
  signString,
}: {
  clickTransId: string;
  serviceId: string;
  merchantTransId: string;
  merchantPrepareId?: string;
  amount: string;
  action: string;
  signTime: string;
  signString: string;
}): boolean {
  const secretKey = process.env.CLICK_SECRET_KEY ?? "";
  let raw: string;
  if (action === "1" && merchantPrepareId) {
    raw = `${clickTransId}${serviceId}${secretKey}${merchantTransId}${merchantPrepareId}${amount}${action}${signTime}`;
  } else {
    raw = `${clickTransId}${serviceId}${secretKey}${merchantTransId}${amount}${action}${signTime}`;
  }
  return createHash("md5").update(raw).digest("hex") === signString;
}

export function buildClickUrl(orderId: string, amountSom: number, returnUrl: string): string {
  const params = new URLSearchParams({
    service_id:        process.env.CLICK_SERVICE_ID ?? "",
    merchant_id:       process.env.CLICK_MERCHANT_ID ?? "",
    amount:            String(amountSom),
    transaction_param: orderId,
    return_url:        returnUrl,
  });
  return `https://my.click.uz/services/pay?${params}`;
}
