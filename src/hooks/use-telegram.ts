"use client";

import { useEffect, useState } from "react";

export interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
}

interface TelegramMainButton {
  text: string;
  setText: (text: string) => void;
  setParams: (params: {
    text?: string;
    color?: string;
    text_color?: string;
    is_active?: boolean;
    is_visible?: boolean;
  }) => void;
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

interface TelegramBackButton {
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { user?: TelegramUser; start_param?: string; [key: string]: unknown };
  colorScheme: "light" | "dark";
  ready: () => void;
  expand: () => void;
  MainButton: TelegramMainButton;
  BackButton: TelegramBackButton;
}

declare global {
  interface Window {
    Telegram?: { WebApp: TelegramWebApp };
  }
}

/**
 * Detect and expose the Telegram WebApp runtime.
 *
 * `isTelegram` is true only when running inside a real Telegram client
 * (initData is non-empty). It resolves after mount, so the server render and
 * first client render both treat us as "not in Telegram" (no hydration drift).
 */
export function useTelegram() {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);

  useEffect(() => {
    const wa = window.Telegram?.WebApp;
    if (wa && wa.initData) {
      setWebApp(wa);
      try {
        wa.expand();
      } catch {
        /* ignore */
      }
    }
  }, []);

  return {
    isTelegram: !!webApp,
    webApp,
    user: webApp?.initDataUnsafe?.user ?? null,
    initData: webApp?.initData ?? "",
    colorScheme: webApp?.colorScheme ?? "dark",
  };
}
