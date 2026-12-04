"use client";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SearchModal } from "@/components/search/search-modal";
import { TelegramMiniAppInit } from "@/components/telegram-miniapp-init";
import { TelegramMainButton } from "@/components/telegram-main-button";
import { TelegramBottomNav } from "@/components/telegram-bottom-nav";
import { useTelegram } from "@/hooks/use-telegram";
import { useSearchModal } from "@/store/search-modal-store";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { isTelegram } = useTelegram();
  const { isOpen, close } = useSearchModal();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <TelegramMiniAppInit />
      <TelegramMainButton />

      {/* Inside Telegram the app uses Telegram's own chrome — hide our navbar */}
      {!isTelegram && <Navbar />}
      <main id="main" className={`flex-1 ${isTelegram ? "pb-16" : ""}`}>
        {children}
      </main>
      {!isTelegram && <Footer />}

      {/* Telegram bottom navigation (5 tabs) */}
      {isTelegram && <TelegramBottomNav />}

      {/* Shared search overlay — works from the navbar and the bottom nav */}
      <SearchModal open={isOpen} onClose={close} />
    </div>
  );
}
