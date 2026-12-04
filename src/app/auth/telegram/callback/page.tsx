"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

/**
 * Telegram OAuth callback.
 *
 * Telegram's `oauth.telegram.org/auth` redirect returns the signed user data
 * in the URL fragment (`#tgAuthResult=<base64 json>`). Fragments are never sent
 * to the server, so this MUST run client-side. We decode it here and hand the
 * payload to NextAuth's `telegram` credentials provider, which verifies the
 * HMAC with the bot token, finds/creates the user, and establishes the session.
 */
function decodeTgAuthResult(hash: string): Record<string, unknown> | null {
  const match = hash.match(/tgAuthResult=([^&]+)/);
  if (!match) return null;
  let b64 = decodeURIComponent(match[1]).replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  try {
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)); // UTF-8 safe (Cyrillic names)
  } catch {
    return null;
  }
}

export default function TelegramCallbackPage() {
  const [error, setError] = useState(false);

  useEffect(() => {
    const data = decodeTgAuthResult(window.location.hash);
    if (!data || data.id == null || !data.hash) {
      setError(true);
      return;
    }

    signIn("telegram", {
      id: String(data.id),
      first_name: (data.first_name as string) ?? "",
      last_name: (data.last_name as string) ?? "",
      username: (data.username as string) ?? "",
      photo_url: (data.photo_url as string) ?? "",
      auth_date: String(data.auth_date ?? ""),
      hash: String(data.hash),
      redirect: false,
    })
      .then((res) => {
        if (res?.error) {
          setError(true);
          return;
        }
        window.location.href = "/";
      })
      .catch(() => setError(true));
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-4 text-center" role="status" aria-live="polite">
      {error ? (
        <>
          <p className="text-[var(--text-primary)] font-semibold">Telegram orqali kirishda xatolik</p>
          <a href="/auth/login" className="text-[#FFD700] text-sm hover:underline">
            Qaytadan urinish
          </a>
        </>
      ) : (
        <>
          <Loader2 size={32} className="text-[#FFD700] animate-spin" aria-hidden="true" />
          <p className="text-[var(--text-secondary)] text-sm">Kirilmoqda...</p>
        </>
      )}
    </div>
  );
}
