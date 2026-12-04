import { prisma } from "@/lib/prisma";
import { HomeBanners } from "./_components/home-banners";
import { HomePromotions } from "./_components/home-promotions";
import { HomeCategories } from "./_components/home-categories";
import { PublicShell } from "@/components/public-shell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tanaka Sushi Roll — Toshkentdagi eng mazali sushi",
  description: "Toza ingredientlardan tayyorlangan sushi va rollar. Tez yetkazib berish.",
};

async function getData() {
  const now = new Date();
  const dateFilter = {
    AND: [
      { OR: [{ startsAt: null as null }, { startsAt: { lte: now } }] },
      { OR: [{ endsAt: null as null }, { endsAt: { gte: now } }] },
    ],
  };

  const [banners, promotions, categories] = await Promise.all([
    prisma.banner.findMany({
      where: { isActive: true, ...dateFilter },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true, imageUrl: true,
        titleUz: true, titleRu: true,
        subtitleUz: true, subtitleRu: true,
        ctaLink: true,
      },
    }),
    prisma.promotion.findMany({
      where: { isActive: true, ...dateFilter },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true, titleUz: true, titleRu: true,
        descriptionUz: true, icon: true, colorTheme: true, type: true,
      },
    }),
    prisma.category.findMany({
      where: { isVisible: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, nameUz: true, nameRu: true, iconUrl: true },
    }),
  ]);

  return { banners, promotions, categories };
}

export default async function HomePage() {
  const { banners, promotions, categories } = await getData();

  return (
    <PublicShell>
      <div className="pb-20">
        <HomeBanners banners={banners} />
        {promotions.length > 0 && <HomePromotions promotions={promotions} />}
        {categories.length > 0 && <HomeCategories categories={categories} />}
        {banners.length === 0 && promotions.length === 0 && categories.length === 0 && (
          <HeroFallback />
        )}
      </div>
    </PublicShell>
  );
}

function HeroFallback() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center gap-6">
      <div>
        <h1 className="text-7xl sm:text-8xl font-black tracking-[0.15em] text-[#FFD700] leading-none">
          TANAKA
        </h1>
        <p className="text-[var(--text-secondary)] text-lg tracking-[0.4em] uppercase mt-3">
          Sushi Roll
        </p>
      </div>

      <p className="text-[var(--text-secondary)] text-lg max-w-sm leading-relaxed">
        Toza ingredientlar, yapon usulida tayyorlangan sushi va rollar.
      </p>

      <a
        href="/menu"
        className="inline-flex items-center gap-2 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold text-base px-8 py-4 rounded-2xl transition-colors shadow-xl shadow-[#FFD700]/20"
      >
        Menyuni ko&apos;rish →
      </a>
    </section>
  );
}
