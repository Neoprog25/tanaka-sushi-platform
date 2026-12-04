"use client";

import Image from "next/image";
import { Plus, Minus } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { useLang } from "@/contexts/lang-context";
import type { CartItem } from "@/types";

interface Product {
  id: string;
  nameUz: string;
  nameRu: string;
  price: number;
  imageUrl: string | null;
  quantityPerSet: number;
  descriptionUz?: string | null;
  descriptionRu?: string | null;
}

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  const { getQuantity, increment, decrement } = useCart();
  const { t, tn } = useLang();
  const qty = getQuantity(product.id);
  const name = tn(product);

  const cartItem: CartItem = {
    productId: product.id,
    nameUz: product.nameUz,
    nameRu: product.nameRu,
    imageUrl: product.imageUrl,
    price: product.price,
    quantity: 1,
  };

  function handleAdd(e: React.MouseEvent) {
    e.stopPropagation();
    increment(cartItem);
  }

  function handleDecrement(e: React.MouseEvent) {
    e.stopPropagation();
    decrement(product.id);
  }

  return (
    <div
      className="group relative bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden cursor-pointer hover:border-[var(--border)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40"
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-[var(--bg-surface)] overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={name}
            fill
            loading="lazy"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl opacity-20">🍣</span>
          </div>
        )}

        {/* Quantity badge */}
        {qty > 0 && (
          <div className="absolute top-2 left-2 bg-[#FFD700] text-black text-xs font-black rounded-full w-6 h-6 flex items-center justify-center shadow-lg">
            {qty}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3.5">
        <p className="text-[var(--text-primary)] font-semibold text-sm line-clamp-2 leading-snug mb-1">
          {name}
        </p>
        <p className="text-[var(--text-secondary)] text-xs mb-3">
          {product.quantityPerSet} dona
        </p>

        <div className="flex items-center justify-between">
          <span className="text-[#FFD700] font-bold text-sm">
            {formatPrice(product.price)}
          </span>

          {qty === 0 ? (
            <button
              onClick={handleAdd}
              aria-label={`${name} ${t("savatga qo'shish", "в корзину")}`}
              className="w-8 h-8 rounded-full bg-[#FFD700] hover:bg-[#FFC200] flex items-center justify-center transition-colors shadow-md shadow-[#FFD700]/20"
            >
              <Plus size={16} className="text-black" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDecrement}
                aria-label={t("Bittasini olib tashlash", "Убрать одну")}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <Minus size={13} className="text-[var(--text-primary)]" aria-hidden="true" />
              </button>
              <span className="text-[var(--text-primary)] font-bold text-sm w-4 text-center" aria-live="polite">
                {qty}
              </span>
              <button
                onClick={handleAdd}
                aria-label={`${name} ${t("yana qo'shish", "добавить ещё")}`}
                className="w-7 h-7 rounded-full bg-[#FFD700] hover:bg-[#FFC200] flex items-center justify-center transition-colors"
              >
                <Plus size={13} className="text-black" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
