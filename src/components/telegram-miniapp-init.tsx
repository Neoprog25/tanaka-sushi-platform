"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { useTelegram } from "@/hooks/use-telegram";

/**
 * Seamless auth inside the Telegram Mini App: on open, if running in Telegram
 * and not signed in, verify the user via initData and sign them in
 * automatically (creating a CUSTOMER if new). Shows a full-screen spinner while
 * authenticating, then renders nothing so the app shows normally.
 *
 * Also handles `?startapp=<orderId>` deep links → /orders/<orderId>.
 */
export function TelegramMiniAppInit() {
  const { isTelegram, webApp, initData } = useTelegram();
  const { status } = useSession();
  const router = useRouter();
  const [done, setDone] = useState(false);
  const tried = useRef(false);
  const navigated = useRef(false);

  // Tell Telegram the app is ready to be displayed.
  useEffect(() => {
    if (isTelegram && webApp) {
      try {
        webApp.ready();
      } catch {
        /* ignore */
      }
    }
  }, [isTelegram, webApp]);

  // Auto sign-in once, only when not already authenticated.
  useEffect(() => {
    if (!isTelegram) return;
    if (status === "authenticated") {
      setDone(true);
      return;
    }
    if (status === "loading" || tried.current || !initData) return;
    tried.current = true;
    signIn("telegram-miniapp", { initData, redirect: false }).finally(() => setDone(true));
  }, [isTelegram, initData, status]);

  // Deep link: ?startapp=<orderId> opens the order tracking page after auth.
  useEffect(() => {
    if (!isTelegram || navigated.current || status !== "authenticated") return;
    const startParam = webApp?.initDataUnsafe?.start_param as string | undefined;
    if (startParam && /^[A-Za-z0-9_-]+$/.test(startParam)) {
      navigated.current = true;
      router.push(`/orders/${startParam}`);
    }
  }, [isTelegram, webApp, status, router]);

  // Full-screen loading while authenticating inside Telegram.
  if (isTelegram && !done && status !== "authenticated") {
    return (
      <div
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-[var(--bg-primary)]"
        role="status"
        aria-live="polite"
      >
        <Loader2 size={36} className="text-[#FFD700] animate-spin" aria-hidden="true" />
        <p className="text-[var(--text-secondary)] text-sm">Kirilmoqda...</p>
      </div>
    );
  }

  return null;
}
