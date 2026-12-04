"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Search, X, Loader2 } from "lucide-react";
import { ProductModal } from "@/components/menu/product-modal";
import { formatPrice } from "@/lib/utils";

interface Product {
  id: string;
  nameUz: string;
  nameRu: string;
  price: number;
  imageUrl: string | null;
  quantityPerSet: number;
  descriptionUz?: string | null;
  descriptionRu?: string | null;
  category?: { nameUz: string } | null;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input and reset state when opened; lock body scroll.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults([]);
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Debounced search as the user types.
  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/products?search=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: Product[]) => setResults(Array.isArray(d) ? d : []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm px-4"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mahsulot qidirish"
          className="max-w-xl mx-auto mt-[8vh] bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 h-14 border-b border-[var(--border)]">
            <Search size={18} className="text-[var(--text-secondary)] shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mahsulot qidirish..."
              className="flex-1 bg-transparent outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-base"
            />
            {loading && <Loader2 size={16} className="text-[#FFD700] animate-spin shrink-0" />}
            <button
              onClick={onClose}
              className="shrink-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="Yopish"
            >
              <X size={18} />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[60vh] overflow-y-auto">
            {query.trim().length < 2 ? (
              <p className="text-[var(--text-secondary)] text-sm text-center py-10">
                Qidirish uchun kamida 2 ta harf kiriting
              </p>
            ) : !loading && results.length === 0 ? (
              <p className="text-[var(--text-secondary)] text-sm text-center py-10">
                Hech narsa topilmadi
              </p>
            ) : (
              <div className="p-2">
                {results.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--panel-hover)] transition-colors text-left"
                  >
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[var(--bg-surface)] shrink-0">
                      {p.imageUrl ? (
                        <Image src={p.imageUrl} alt={p.nameUz} fill className="object-cover" sizes="48px" />
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center text-xl">🍣</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[var(--text-primary)] text-sm font-medium truncate">{p.nameUz}</p>
                      {p.category?.nameUz && (
                        <p className="text-[var(--text-secondary)] text-xs truncate">{p.category.nameUz}</p>
                      )}
                    </div>
                    <span className="text-[#FFD700] font-bold text-sm shrink-0">
                      {formatPrice(p.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product detail opens on top of the search overlay */}
      <ProductModal
        product={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
