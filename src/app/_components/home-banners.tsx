"use client";

import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { useLang } from "@/contexts/lang-context";

interface Banner {
  id: string;
  imageUrl: string;
  titleUz: string | null;
  titleRu: string | null;
  subtitleUz: string | null;
  subtitleRu: string | null;
  ctaLink: string | null;
}

export function HomeBanners({ banners }: { banners: Banner[] }) {
  const { t } = useLang();
  if (banners.length === 0) {
    return (
      <section className="relative h-[50vh] min-h-[320px] max-h-[480px] flex items-center justify-center overflow-hidden bg-[var(--bg-primary)]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#111111]/20 to-[#111111]" />
        <div className="absolute inset-0 flex items-center justify-center opacity-5 select-none pointer-events-none">
          <span className="text-[22rem] font-black tracking-widest text-[var(--text-primary)] leading-none">
            寿司
          </span>
        </div>

        <div className="relative z-10 text-center px-4">
          <h1 className="text-6xl sm:text-8xl font-black tracking-[0.15em] text-[#FFD700] leading-none">
            TANAKA
          </h1>
          <p className="text-[var(--text-secondary)] text-base tracking-[0.5em] uppercase mt-3">
            Sushi Roll
          </p>
          <p className="text-[var(--text-secondary)] mt-5 text-lg max-w-xs mx-auto">
            {t("Yapon usulida tayyorlangan eng mazali sushilar", "Самые вкусные суши по японскому рецепту")}
          </p>
          <Link
            href="/menu"
            className="inline-flex mt-7 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold px-8 py-3.5 rounded-2xl transition-colors shadow-xl shadow-[#FFD700]/25 text-base"
          >
            {t("Menyuni ko'rish", "Смотреть меню")} →
          </Link>
        </div>
      </section>
    );
  }

  return (
    <Carousel
      opts={{ loop: true }}
      plugins={[Autoplay({ delay: 4500, stopOnInteraction: false })]}
      className="w-full"
    >
      <CarouselContent>
        {banners.map((banner) => (
          <CarouselItem key={banner.id}>
            <BannerSlide banner={banner} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}

function BannerSlide({ banner }: { banner: Banner }) {
  const { lang } = useLang();
  const title = lang === "ru" ? banner.titleRu || banner.titleUz : banner.titleUz;
  const subtitle = lang === "ru" ? banner.subtitleRu || banner.subtitleUz : banner.subtitleUz;
  const content = (
    <div className="relative h-[50vh] min-h-[280px] max-h-[460px] w-full overflow-hidden bg-[var(--bg-card)]">
      <Image
        src={banner.imageUrl}
        alt={banner.titleUz ?? "Banner"}
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-transparent to-transparent" />

      {(title || subtitle) && (
        <div className="absolute bottom-6 left-6 right-6">
          {title && (
            <h2 className="text-white font-black text-2xl sm:text-3xl leading-tight drop-shadow">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-white/80 mt-1 text-sm sm:text-base drop-shadow">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );

  return banner.ctaLink ? (
    <Link href={banner.ctaLink}>{content}</Link>
  ) : (
    content
  );
}
