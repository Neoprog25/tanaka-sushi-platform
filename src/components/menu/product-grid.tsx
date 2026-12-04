"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { ProductCard } from "./product-card";
import { ProductModal } from "./product-modal";
import { CategoryBar } from "./category-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/contexts/lang-context";

interface Category {
  id: string;
  nameUz: string;
  nameRu: string;
  iconUrl?: string | null;
  sortOrder: number;
}

interface Product {
  id: string;
  nameUz: string;
  nameRu: string;
  price: number;
  imageUrl: string | null;
  quantityPerSet: number;
  descriptionUz?: string | null;
  descriptionRu?: string | null;
  categoryId: string;
  category: Category;
}

interface ProductGridProps {
  branchId?: string;
}

export function ProductGrid({ branchId }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const { t, tn } = useLang();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const params = branchId ? `?branchId=${branchId}` : "";
        const [prodRes, catRes] = await Promise.all([
          fetch(`/api/products${params}`),
          fetch("/api/categories"),
        ]);
        const [prods, cats]: [Product[], Category[]] = await Promise.all([
          prodRes.json(),
          catRes.json(),
        ]);
        setProducts(prods);
        setCategories(cats);
        if (cats.length > 0) setActiveCategory(cats[0].id);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [branchId]);

  // Scroll-spy: watch section headers
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveCategory(entry.target.id.replace("cat-", ""));
          }
        }
      },
      { rootMargin: "-110px 0px -60% 0px", threshold: 0 }
    );

    categories.forEach(({ id }) => {
      const el = document.getElementById(`cat-${id}`);
      if (el) observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [categories]);

  // Group products by category
  const grouped = categories
    .map((cat) => ({
      category: cat,
      products: products.filter((p) => p.categoryId === cat.id),
    }))
    .filter((g) => g.products.length > 0);

  if (loading) {
    return (
      <>
        <div className="sticky top-14 z-30 bg-[var(--bg-primary)] border-b border-[var(--border)] px-4 py-2.5">
          <div className="flex gap-2 max-w-5xl mx-auto">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full bg-white/5" />
            ))}
          </div>
        </div>
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-6 w-36 rounded-lg bg-white/5 mb-5" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, j) => (
                  <Skeleton key={j} className="h-52 rounded-2xl bg-white/5" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <CategoryBar
        categories={categories}
        activeId={activeCategory}
        onSelect={setActiveCategory}
      />

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-12">
        {grouped.map(({ category, products: catProducts }) => (
          <section key={category.id} id={`cat-${category.id}`}>
            <h2 className="text-[var(--text-primary)] font-black text-2xl mb-5 flex items-center gap-2">
              {category.iconUrl && (
                <Image
                  src={category.iconUrl}
                  alt=""
                  width={28}
                  height={28}
                  className="object-contain"
                />
              )}
              {tn(category)}
              <span className="text-[var(--text-secondary)] font-normal text-base ml-1">
                {catProducts.length}
              </span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {catProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </section>
        ))}

        {grouped.length === 0 && (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">🍣</p>
            <p className="text-[var(--text-secondary)]">{t("Mahsulotlar topilmadi", "Продукты не найдены")}</p>
          </div>
        )}
      </div>

      <ProductModal
        product={selectedProduct}
        open={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}
