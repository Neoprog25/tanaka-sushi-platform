"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UtensilsCrossed, Search, ShoppingBag, User } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useSearchModal } from "@/store/search-modal-store";
import { useLang } from "@/contexts/lang-context";

/** Five-tab bottom navigation shown only inside the Telegram Mini App. */
export function TelegramBottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const openSearch = useSearchModal((s) => s.open);
  const { t } = useLang();

  const baseCls = "flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[56px] py-1.5 text-[10px] font-medium transition-colors";
  const activeCls = "text-[#FFD700]";
  const idleCls = "text-[var(--text-secondary)]";

  const isActive = (test: boolean) => (test ? activeCls : idleCls);

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 flex bg-[var(--bg-card)] border-t border-[var(--border)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Asosiy navigatsiya"
    >
      <Link href="/" className={`${baseCls} ${isActive(pathname === "/")}`}>
        <Home size={22} aria-hidden="true" />
        {t("Bosh sahifa", "Главная")}
      </Link>

      <Link href="/menu" className={`${baseCls} ${isActive(pathname.startsWith("/menu"))}`}>
        <UtensilsCrossed size={22} aria-hidden="true" />
        {t("Menyu", "Меню")}
      </Link>

      <button onClick={openSearch} className={`${baseCls} ${idleCls}`} aria-label={t("Qidiruv", "Поиск")}>
        <Search size={22} aria-hidden="true" />
        {t("Qidiruv", "Поиск")}
      </button>

      <Link href="/cart" className={`${baseCls} ${isActive(pathname.startsWith("/cart"))}`}>
        <span className="relative">
          <ShoppingBag size={22} aria-hidden="true" />
          {totalItems > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 flex items-center justify-center bg-[#FFD700] text-black text-[9px] font-black rounded-full leading-none">
              {totalItems > 99 ? "99+" : totalItems}
            </span>
          )}
        </span>
        {t("Savatcha", "Корзина")}
      </Link>

      <Link
        href="/profile"
        className={`${baseCls} ${isActive(pathname.startsWith("/profile") || pathname.startsWith("/orders"))}`}
      >
        <User size={22} aria-hidden="true" />
        {t("Profil", "Профиль")}
      </Link>
    </nav>
  );
}
