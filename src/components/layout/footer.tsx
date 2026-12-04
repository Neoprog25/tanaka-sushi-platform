"use client";

import { useLang } from "@/contexts/lang-context";

// Telegram brand glyph (lucide has no Telegram icon).
function TelegramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
    </svg>
  );
}

// Instagram brand glyph (camera outline + lens + flash dot).
function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-primary)]">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="text-center sm:text-left">
            <span className="text-lg font-black tracking-[0.2em] text-[#FFD700]">TANAKA</span>
            <p className="text-[var(--text-secondary)] text-xs mt-1">
              {t("Toshkentdagi eng mazali sushi va rollar", "Самые вкусные суши и роллы в Ташкенте")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://t.me/tanaka_sushirolluz"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram kanal"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[#FFD700] hover:border-[#FFD700]/50 transition-colors"
            >
              <TelegramIcon size={20} />
            </a>
            <a
              href="https://www.instagram.com/tanaka_sushiroll"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[#FFD700] hover:border-[#FFD700]/50 transition-colors"
            >
              <InstagramIcon size={20} />
            </a>
          </div>
        </div>

        <p className="text-[var(--text-secondary)] text-[11px] text-center mt-6">
          © {new Date().getFullYear()} Tanaka Sushi Roll. {t("Barcha huquqlar himoyalangan.", "Все права защищены.")}
        </p>
      </div>
    </footer>
  );
}
