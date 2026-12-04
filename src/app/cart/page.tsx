"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShoppingBag, ArrowLeft, UtensilsCrossed } from "lucide-react";
import { CartItemRow } from "@/components/cart/cart-item";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/use-cart";
import { useAuthModal } from "@/store/auth-modal-store";
import { formatPrice } from "@/lib/utils";
import { PublicShell } from "@/components/public-shell";
import { useLang } from "@/contexts/lang-context";

export default function CartPage() {
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const { data: session } = useSession();
  const { open: openAuth } = useAuthModal();
  const { t } = useLang();
  const router = useRouter();

  function handleCheckout() {
    if (!session) {
      openAuth("/checkout");
    } else {
      router.push("/checkout");
    }
  }

  if (items.length === 0) {
    return (
      <PublicShell>
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center gap-5">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
            <ShoppingBag size={36} className="text-[var(--text-secondary)]" />
          </div>
          <div>
            <p className="text-[var(--text-primary)] font-bold text-xl">{t("Savat bo'sh", "Корзина пуста")}</p>
            <p className="text-[var(--text-secondary)] text-sm mt-1">{t("Menyudan mahsulot qo'shing", "Добавьте товары из меню")}</p>
          </div>
          <Link href="/menu">
            <Button className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2">
              <UtensilsCrossed size={16} aria-hidden="true" />
              {t("Menyuga o'tish", "Перейти в меню")}
            </Button>
          </Link>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="max-w-lg mx-auto px-4 py-6 pb-36">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/menu"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <ArrowLeft size={18} className="text-[var(--text-primary)]" />
          </Link>
          <h1 className="text-[var(--text-primary)] font-black text-2xl">{t("Savatcha", "Корзина")}</h1>
          <span className="text-[var(--text-secondary)] text-sm font-normal">
            {totalItems} {t("ta mahsulot", "товаров")}
          </span>
          <button
            onClick={clearCart}
            className="ml-auto text-xs text-red-400/70 hover:text-red-400 transition-colors"
          >
            {t("Tozalash", "Очистить")}
          </button>
        </div>

        {/* Items */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl px-4">
          {items.map((item) => (
            <CartItemRow key={item.productId} item={item} />
          ))}
        </div>

        {/* Summary */}
        <div className="mt-4 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text-secondary)]">{t("Mahsulotlar", "Продукты")} ({totalItems} {t("ta", "шт")})</span>
            <span className="text-[var(--text-primary)]">{formatPrice(totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text-secondary)]">{t("Yetkazish", "Доставка")}</span>
            <span className="text-[var(--text-secondary)]">{t("Keyingi bosqichda", "На следующем шаге")}</span>
          </div>
          <Separator className="bg-white/8" />
          <div className="flex justify-between font-bold text-lg">
            <span className="text-[var(--text-primary)]">{t("Jami", "Итого")}</span>
            <span className="text-[#FFD700]">{formatPrice(totalPrice)}</span>
          </div>
        </div>

        {/* Sticky CTA */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[var(--bg-primary)] backdrop-blur-md border-t border-[var(--border)]">
          <div className="max-w-lg mx-auto">
            <Button
              onClick={handleCheckout}
              className="w-full h-14 bg-[#FFD700] hover:bg-[#FFC200] text-black font-black text-base gap-2 shadow-xl shadow-[#FFD700]/15 transition-colors"
            >
              <ShoppingBag size={20} aria-hidden="true" />
              {t("Buyurtma berish", "Оформить заказ")} — {formatPrice(totalPrice)}
            </Button>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
