"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { ProductGrid } from "@/components/menu/product-grid";
import { BranchSelectModal } from "@/components/branch/branch-select-modal";
import { useBranch } from "@/hooks/use-branch";
import { useLang } from "@/contexts/lang-context";
import { PublicShell } from "@/components/public-shell";

export default function MenuPage() {
  const { selectedBranch } = useBranch();
  const { t } = useLang();
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <PublicShell>
      <div className="min-h-screen">
        {!selectedBranch && (
          <div className="bg-[#FFD700]/10 border-b border-[#FFD700]/20 px-4 py-3">
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin size={15} className="text-[#FFD700] shrink-0" aria-hidden="true" />
                <span className="text-[var(--text-secondary)]">
                  {t(
                    "Filialni tanlasangiz, mavjud mahsulotlar ko'rinadi",
                    "Выберите филиал, чтобы увидеть доступные товары"
                  )}
                </span>
              </div>
              <button
                onClick={() => setBranchModalOpen(true)}
                className="shrink-0 text-xs font-bold text-[#FFD700] hover:text-[#FFC200] transition-colors whitespace-nowrap"
              >
                {t("Tanlash", "Выбрать")} →
              </button>
            </div>
          </div>
        )}

        <ProductGrid branchId={selectedBranch?.id} />

        <BranchSelectModal
          open={branchModalOpen}
          onOpenChange={setBranchModalOpen}
        />
      </div>
    </PublicShell>
  );
}
