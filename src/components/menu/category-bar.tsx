"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useLang } from "@/contexts/lang-context";

interface Category {
  id: string;
  nameUz: string;
  nameRu?: string | null;
  iconUrl?: string | null;
}

interface CategoryBarProps {
  categories: Category[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function CategoryBar({ categories, activeId, onSelect }: CategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const { tn } = useLang();

  // Keep active tab in view when it changes via scroll-spy
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
  }, [activeId]);

  function handleClick(id: string) {
    onSelect(id);
    const section = document.getElementById(`cat-${id}`);
    if (section) {
      const offset = 110; // navbar + category bar height
      const top = section.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  return (
    <div className="sticky top-14 z-30 bg-[var(--bg-primary)] backdrop-blur-md border-b border-[var(--border)]">
      <div
        ref={scrollRef}
        className="flex gap-1 px-4 py-2.5 overflow-x-auto scrollbar-hide max-w-5xl mx-auto"
      >
        {categories.map((cat) => {
          const isActive = activeId === cat.id;
          return (
            <button
              key={cat.id}
              ref={isActive ? activeRef : null}
              onClick={() => handleClick(cat.id)}
              className={cn(
                "shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                isActive
                  ? "bg-[#FFD700] text-black font-bold shadow-md shadow-[#FFD700]/20"
                  : "bg-white/5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
              )}
            >
              {cat.iconUrl && (
                <Image src={cat.iconUrl} alt="" width={16} height={16} className="object-contain" />
              )}
              {tn(cat)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
