"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useLang } from "@/contexts/lang-context";
import { cn } from "@/lib/utils";

interface CartIconProps {
  onClick?: () => void;
  className?: string;
}

export function CartIcon({ onClick, className }: CartIconProps) {
  const { totalItems } = useCart();
  const { t } = useLang();

  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/8 transition-colors",
        className
      )}
      aria-label={t(
        `Savatcha (${totalItems} ta mahsulot)`,
        `Корзина (${totalItems} товаров)`
      )}
    >
      <ShoppingBag size={22} className="text-[var(--text-primary)]" aria-hidden="true" />
      {totalItems > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-[#FFD700] text-black text-[10px] font-black rounded-full px-1 leading-none">
          {totalItems > 99 ? "99+" : totalItems}
        </span>
      )}
    </button>
  );
}
