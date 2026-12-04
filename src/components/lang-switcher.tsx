"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useLang, type Lang } from "@/contexts/lang-context";

const LANGS: { code: Lang; flag: string; label: string; short: string }[] = [
  { code: "uz", flag: "🇺🇿", label: "O'zbekcha", short: "UZ" },
  { code: "ru", flag: "🇷🇺", label: "Русский", short: "RU" },
];

export function LangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function choose(code: Lang) {
    setLang(code);
    setOpen(false);
  }

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 h-9 px-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[#FFD700]/50 transition-colors"
        aria-label="Tilni tanlash"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-sm leading-none">{current.flag}</span>
        <span className="text-xs font-semibold text-[var(--text-primary)]">
          {mounted ? current.short : "UZ"}
        </span>
        <ChevronDown
          size={12}
          className={`text-[var(--text-secondary)] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Til"
          className="absolute right-0 top-full mt-2 w-44 z-50 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl shadow-black/30 overflow-hidden p-1"
        >
          {LANGS.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                role="option"
                aria-selected={active}
                onClick={() => choose(l.code)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                  active ? "bg-[#FFD700]/10" : "hover:bg-[var(--panel-hover)]"
                }`}
              >
                <span className="text-base leading-none">{l.flag}</span>
                <span
                  className={`flex-1 text-sm font-medium ${
                    active ? "text-[#FFD700]" : "text-[var(--text-primary)]"
                  }`}
                >
                  {l.label}
                </span>
                {active && <Check size={15} className="text-[#FFD700] shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
