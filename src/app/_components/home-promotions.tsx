"use client";

import { useLang } from "@/contexts/lang-context";

const THEME_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  YELLOW: { bg: "bg-[#FFD700]/10", text: "text-[#FFD700]", border: "border-[#FFD700]/20" },
  TEAL:   { bg: "bg-teal-500/10",  text: "text-teal-400",  border: "border-teal-500/20" },
  PURPLE: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" },
  RED:    { bg: "bg-red-500/10",    text: "text-red-400",    border: "border-red-500/20" },
  GREEN:  { bg: "bg-green-500/10",  text: "text-green-400",  border: "border-green-500/20" },
};

interface Promotion {
  id: string;
  titleUz: string;
  titleRu?: string | null;
  descriptionUz: string | null;
  icon: string | null;
  colorTheme: string;
  type: string;
}

export function HomePromotions({ promotions }: { promotions: Promotion[] }) {
  const { t, lang } = useLang();
  return (
    <section className="px-4 py-8 max-w-5xl mx-auto">
      <h2 className="text-[var(--text-primary)] font-black text-2xl mb-5">{t("Aksiyalar", "Акции")}</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
        {promotions.map((promo) => {
          const theme = THEME_STYLES[promo.colorTheme] ?? THEME_STYLES.YELLOW;
          return (
            <div
              key={promo.id}
              className={`shrink-0 w-64 rounded-2xl border p-5 ${theme.bg} ${theme.border}`}
            >
              {promo.icon && (
                <span className="text-3xl block mb-3">{promo.icon}</span>
              )}
              <h3 className={`font-bold text-base ${theme.text}`}>
                {lang === "ru" ? promo.titleRu || promo.titleUz : promo.titleUz}
              </h3>
              {promo.descriptionUz && (
                <p className="text-[var(--text-secondary)] text-sm mt-1.5 leading-snug">
                  {promo.descriptionUz}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
