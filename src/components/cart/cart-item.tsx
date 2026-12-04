"use client";

import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import type { CartItem } from "@/types";

interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const { increment, decrement, removeItem } = useCart();

  const cartItem: CartItem = { ...item };

  return (
    <div className="flex items-center gap-3 py-4 border-b border-[var(--border)] last:border-0">
      {/* Thumbnail */}
      <div className="w-[60px] h-[60px] rounded-xl bg-[#222] overflow-hidden shrink-0 relative">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.nameUz}
            fill
            className="object-cover"
            sizes="60px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xl">🍣</div>
        )}
      </div>

      {/* Name + unit price */}
      <div className="flex-1 min-w-0">
        <p className="text-[var(--text-primary)] font-medium text-sm line-clamp-2 leading-snug">
          {item.nameUz}
        </p>
        <p className="text-[var(--text-secondary)] text-xs mt-0.5">{formatPrice(item.price)} / dona</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-end gap-2 shrink-0">
        {/* +/- */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => decrement(item.productId)}
            className="w-7 h-7 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center transition-colors"
          >
            <Minus size={12} className="text-[var(--text-primary)]" />
          </button>
          <span className="text-[var(--text-primary)] font-bold text-sm w-5 text-center">
            {item.quantity}
          </span>
          <button
            onClick={() => increment(cartItem)}
            className="w-7 h-7 rounded-full bg-[#FFD700] hover:bg-[#FFC200] flex items-center justify-center transition-colors"
          >
            <Plus size={12} className="text-black" />
          </button>
        </div>

        {/* Row total + remove */}
        <div className="flex items-center gap-2">
          <span className="text-[#FFD700] font-bold text-sm">
            {formatPrice(item.price * item.quantity)}
          </span>
          <button
            onClick={() => removeItem(item.productId)}
            className="w-6 h-6 rounded-full bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors"
          >
            <Trash2 size={11} className="text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
