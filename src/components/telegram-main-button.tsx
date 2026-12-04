"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { useTelegram } from "@/hooks/use-telegram";
import { formatPrice } from "@/lib/utils";

/**
 * Drives the Telegram MainButton from the cart: shows
 * "Buyurtma berish — <total>" (yellow) when the cart has items, hidden
 * otherwise (and on the checkout page). Tapping it goes to /checkout.
 */
export function TelegramMainButton() {
  const { isTelegram, webApp } = useTelegram();
  const { totalItems, totalPrice } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  // Wire the click handler once.
  useEffect(() => {
    if (!isTelegram || !webApp) return;
    const handler = () => router.push("/checkout");
    webApp.MainButton.onClick(handler);
    return () => webApp.MainButton.offClick(handler);
  }, [isTelegram, webApp, router]);

  // Reflect the cart state.
  useEffect(() => {
    if (!isTelegram || !webApp) return;
    const mb = webApp.MainButton;
    const showable = totalItems > 0 && pathname !== "/checkout";
    if (showable) {
      mb.setParams({
        text: `Buyurtma berish — ${formatPrice(totalPrice)}`,
        color: "#FFD700",
        text_color: "#000000",
        is_active: true,
        is_visible: true,
      });
    } else {
      mb.hide();
    }
  }, [isTelegram, webApp, totalItems, totalPrice, pathname]);

  return null;
}
