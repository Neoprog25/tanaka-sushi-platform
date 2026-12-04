"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, MapPin, Check, Loader2 } from "lucide-react";
import { useBranch } from "@/hooks/use-branch";
import { useLang } from "@/contexts/lang-context";
import type { BranchWithDistance } from "@/types";

/**
 * Custom branch selector for the navbar — a Tailwind-styled dropdown
 * (dark surface, yellow accent, rounded) instead of a native <select>.
 */
export function BranchDropdown() {
  const { selectedBranch, setSelectedBranch } = useBranch();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [branches, setBranches] = useState<BranchWithDistance[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside.
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Lazy-load branches the first time the menu opens.
  useEffect(() => {
    if (!open || branches.length > 0) return;
    setLoading(true);
    fetch("/api/branches")
      .then((r) => r.json())
      .then((d: BranchWithDistance[]) => setBranches(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, branches.length]);

  function choose(b: BranchWithDistance) {
    setSelectedBranch(b);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative min-w-0 flex-1 max-w-[220px]">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Filialni tanlang"
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[#FFD700]/50 transition-colors"
      >
        <MapPin size={13} className="shrink-0 text-[#FFD700]" />
        <span className="flex-1 text-left text-xs text-[var(--text-primary)] truncate font-medium">
          {selectedBranch ? selectedBranch.nameUz : t("Filial tanlang", "Выбрать филиал")}
        </span>
        <ChevronDown
          size={12}
          className={`shrink-0 text-[var(--text-secondary)] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-64 max-w-[80vw] z-50 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl shadow-black/30 overflow-hidden">
          <div className="max-h-72 overflow-y-auto p-1">
            {loading ? (
              <div className="flex justify-center py-5">
                <Loader2 size={18} className="text-[#FFD700] animate-spin" />
              </div>
            ) : branches.length === 0 ? (
              <p className="text-[var(--text-secondary)] text-xs text-center py-5">
                Filiallar topilmadi
              </p>
            ) : (
              branches.map((b) => {
                const active = selectedBranch?.id === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => choose(b)}
                    className={`w-full flex items-start gap-2 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      active ? "bg-[#FFD700]/10" : "hover:bg-white/5"
                    }`}
                  >
                    <MapPin
                      size={14}
                      className={`shrink-0 mt-0.5 ${active ? "text-[#FFD700]" : "text-[var(--text-secondary)]"}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          active ? "text-[#FFD700]" : "text-[var(--text-primary)]"
                        }`}
                      >
                        {b.nameUz}
                      </p>
                      <p className="text-[var(--text-secondary)] text-xs truncate">{b.address}</p>
                    </div>
                    {active && <Check size={14} className="shrink-0 mt-0.5 text-[#FFD700]" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
