"use client";

import { useCartStore } from "@/store/cart-store";
import type { CartItem } from "@/types";

export function useCart() {
  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
  } = useCartStore();

  function getQuantity(productId: string) {
    return items.find((i) => i.productId === productId)?.quantity ?? 0;
  }

  function increment(item: CartItem) {
    const qty = getQuantity(item.productId);
    if (qty === 0) addItem({ ...item, quantity: 1 });
    else updateQuantity(item.productId, qty + 1);
  }

  function decrement(productId: string) {
    const qty = getQuantity(productId);
    if (qty > 0) updateQuantity(productId, qty - 1);
  }

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems: totalItems(),
    totalPrice: totalPrice(),
    getQuantity,
    increment,
    decrement,
  };
}
