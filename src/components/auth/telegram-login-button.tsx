"use client";

// Bot id is the numeric part of the bot token (public — it appears in the
// OAuth URL). Origin/return_to are pinned to the production domain so the flow
// works even when the page is served from a Vercel preview URL (which would
// otherwise cause Telegram's "Bot domain invalid" error).
const BOT_ID = process.env.NEXT_PUBLIC_TELEGRAM_BOT_ID || "";
const APP_ORIGIN = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export function TelegramLoginButton() {
  function handleLogin() {
    const params = new URLSearchParams({
      bot_id: BOT_ID,
      origin: APP_ORIGIN,
      request_access: "write",
      return_to: `${APP_ORIGIN}/auth/telegram/callback`,
    });
    window.location.href = `https://oauth.telegram.org/auth?${params.toString()}`;
  }

  return (
    <button
      type="button"
      onClick={handleLogin}
      className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1c8fc7] text-white font-bold transition-colors"
    >
      <TelegramGlyph />
      Telegram orqali kirish
    </button>
  );
}

function TelegramGlyph() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
    </svg>
  );
}
