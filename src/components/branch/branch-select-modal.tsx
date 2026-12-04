"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BranchCard } from "./branch-card";
import { useBranch } from "@/hooks/use-branch";
import { haversineDistance } from "@/lib/haversine";
import type { BranchWithDistance } from "@/types";

interface BranchSelectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BranchSelectModal({ open, onOpenChange }: BranchSelectModalProps) {
  const { selectedBranch, setSelectedBranch } = useBranch();
  const [branches, setBranches] = useState<BranchWithDistance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/branches");
        const data: BranchWithDistance[] = await res.json();

        // Optionally sort by distance if geolocation is available
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
              const withDist = data.map((b) => ({
                ...b,
                distanceKm: haversineDistance(
                  coords.latitude,
                  coords.longitude,
                  b.latitude,
                  b.longitude
                ),
              }));
              withDist.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
              setBranches(withDist);
              setLoading(false);
            },
            () => {
              setBranches(data);
              setLoading(false);
            },
            { timeout: 4000 }
          );
        } else {
          setBranches(data);
          setLoading(false);
        }
      } catch {
        setLoading(false);
      }
    }

    load();
  }, [open]);

  function handleSelect(branch: BranchWithDistance) {
    setSelectedBranch(branch);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-primary)] max-w-lg max-h-[85vh] overflow-hidden flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-[var(--border)] shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xl font-black tracking-[0.15em] text-[#FFD700]">
              TANAKA
            </span>
            <div className="h-4 w-px bg-white/15" />
            <DialogTitle className="text-[var(--text-primary)] font-semibold text-base">
              Filialni tanlang
            </DialogTitle>
          </div>
          <p className="text-[var(--text-secondary)] text-sm mt-1">
            Buyurtma qaysi filialdan yetkazilsin?
          </p>
        </DialogHeader>

        {/* Branch list */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-2xl bg-white/5" />
            ))
          ) : branches.length === 0 ? (
            <p className="text-center text-[var(--text-secondary)] py-8">
              Faol filiallar topilmadi
            </p>
          ) : (
            branches.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                selected={selectedBranch?.id === branch.id}
                onSelect={handleSelect}
              />
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
