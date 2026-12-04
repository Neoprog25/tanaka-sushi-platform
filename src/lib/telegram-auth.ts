import crypto from "crypto";

// Fields Telegram includes in the data-check-string (everything except `hash`).
const FIELDS = ["auth_date", "first_name", "id", "last_name", "photo_url", "username"];

/**
 * Verify a Telegram Login Widget payload.
 * https://core.telegram.org/widgets/login#checking-authorization
 *
 * Recomputes the HMAC-SHA256 of the sorted data-check-string using
 * SHA256(bot_token) as the key and compares it to the provided hash in
 * constant time, then rejects stale payloads (replay protection).
 */
export function verifyTelegramAuth(
  data: Record<string, string | undefined>,
  botToken: string,
  maxAgeSeconds = 86_400
): boolean {
  const hash = data.hash;
  if (!hash || !data.auth_date) return false;

  const checkString = FIELDS
    .filter((k) => data[k] != null && data[k] !== "")
    .sort()
    .map((k) => `${k}=${data[k]}`)
    .join("\n");

  const secret = crypto.createHash("sha256").update(botToken).digest();
  const hmac = crypto.createHmac("sha256", secret).update(checkString).digest("hex");

  let hashBuf: Buffer;
  let hmacBuf: Buffer;
  try {
    hashBuf = Buffer.from(hash, "hex");
    hmacBuf = Buffer.from(hmac, "hex");
  } catch {
    return false;
  }
  if (hashBuf.length !== hmacBuf.length || !crypto.timingSafeEqual(hashBuf, hmacBuf)) {
    return false;
  }

  const authDate = Number(data.auth_date);
  if (!Number.isFinite(authDate)) return false;
  if (Date.now() / 1000 - authDate > maxAgeSeconds) return false;

  return true;
}

export interface TelegramMiniAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

/**
 * Verify Telegram Mini App `initData`.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 *
 * NOTE: the secret key differs from the Login Widget — here it is
 * HMAC-SHA256(key="WebAppData", bot_token), not SHA256(bot_token).
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string,
  maxAgeSeconds = 86_400
): { valid: boolean; user: TelegramMiniAppUser | null } {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return { valid: false, user: null };
  params.delete("hash");

  const pairs: string[] = [];
  params.forEach((v, k) => pairs.push(`${k}=${v}`));
  const dataCheckString = pairs.sort().join("\n");

  const secret = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const computed = crypto.createHmac("sha256", secret).update(dataCheckString).digest("hex");

  let a: Buffer;
  let b: Buffer;
  try {
    a = Buffer.from(computed, "hex");
    b = Buffer.from(hash, "hex");
  } catch {
    return { valid: false, user: null };
  }
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, user: null };
  }

  const authDate = Number(params.get("auth_date"));
  if (!Number.isFinite(authDate) || Date.now() / 1000 - authDate > maxAgeSeconds) {
    return { valid: false, user: null };
  }

  let user: TelegramMiniAppUser | null = null;
  const userStr = params.get("user");
  if (userStr) {
    try {
      user = JSON.parse(userStr) as TelegramMiniAppUser;
    } catch {
      /* ignore */
    }
  }

  return { valid: true, user };
}
