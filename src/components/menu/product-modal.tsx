"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { useLang } from "@/contexts/lang-context";
import { toast } from "sonner";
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

interface ProductModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

export function ProductModal({ product, open, onClose }: ProductModalProps) {
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { t, tn, lang } = useLang();

  if (!product) return null;

  const name = tn(product);
  const description = lang === "ru" ? product.descriptionRu || product.descriptionUz : product.descriptionUz;

  function handleAdd() {
    if (!product) return;
    const item: CartItem = {
      productId: product.id,
      nameUz: product.nameUz,
      nameRu: product.nameRu,
      imageUrl: product.imageUrl,
      price: product.price,
      quantity: qty,
    };
    addItem(item);
    toast.success(t(`${product.nameUz} savatga qo'shildi`, `${product.nameRu || product.nameUz} добавлен в корзину`), {
      description: `${qty} ${t("ta", "шт")} · ${formatPrice(product.price * qty)}`,
    });
    setQty(1);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-primary)] p-0 max-w-md overflow-hidden gap-0">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center hover:bg-black/80 transition-colors"
        >
          <X size={16} className="text-[var(--text-primary)]" />
        </button>

        {/* Image */}
        <div className="relative aspect-[16/9] bg-[var(--bg-card)] w-full">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={name}
              fill
              loading="lazy"
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 480px"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-8xl opacity-15">🍣</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-6 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{name}</h2>
            <p className="text-[var(--text-secondary)] text-sm mt-1">
              {product.quantityPerSet} {t("dona · set", "шт · сет")}
            </p>
          </div>

          {description && (
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
              {description}
            </p>
          )}

          {/* Quantity + price */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-1">
              <button
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <Minus size={15} className="text-[var(--text-primary)]" />
              </button>
              <span className="text-[var(--text-primary)] font-bold text-lg w-6 text-center">
                {qty}
              </span>
              <button
                onClick={() => setQty((v) => v + 1)}
                className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <Plus size={15} className="text-[var(--text-primary)]" />
              </button>
            </div>

            <span className="text-[#FFD700] font-black text-xl">
              {formatPrice(product.price * qty)}
            </span>
          </div>

          <Button
            onClick={handleAdd}
            className="w-full h-12 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold text-base gap-2 transition-colors"
          >
            <ShoppingBag size={18} aria-hidden="true" />
            {t("Savatga qo'shish", "В корзину")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
