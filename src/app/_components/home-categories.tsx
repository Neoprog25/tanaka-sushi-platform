"use client";

import Image from "next/image";
import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { useLang } from "@/contexts/lang-context";

interface Category {
  id: string;
  nameUz: string;
  nameRu?: string | null;
  iconUrl: string | null;
}

export function HomeCategories({ categories }: { categories: Category[] }) {
  const { t, tn } = useLang();
  return (
    <section className="px-4 py-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[var(--text-primary)] font-black text-2xl">{t("Kategoriyalar", "Категории")}</h2>
        <Link
          href="/menu"
          className="text-[#FFD700] text-sm font-medium hover:text-[#FFC200] transition-colors flex items-center gap-1"
        >
          {t("Barchasi", "Все")}
          <span className="text-lg leading-none" aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/menu#cat-${cat.id}`}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FFD700]/40 hover:bg-[#FFD700]/5 transition-all group"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              {cat.iconUrl ? (
                <Image src={cat.iconUrl} alt={tn(cat)} width={36} height={36} className="object-contain" />
              ) : (
                <UtensilsCrossed size={22} className="text-[var(--text-secondary)] group-hover:text-[#FFD700]/60 transition-colors" aria-hidden="true" />
              )}
            </div>
            <span className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] text-xs font-medium text-center leading-tight transition-colors">
              {tn(cat)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
