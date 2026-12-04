"use client";

import { MapPin, Phone, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isBranchOpen } from "@/lib/utils";
import type { BranchWithDistance } from "@/types";

interface BranchCardProps {
  branch: BranchWithDistance;
  selected?: boolean;
  onSelect: (branch: BranchWithDistance) => void;
}

export function BranchCard({ branch, selected, onSelect }: BranchCardProps) {
  const open = isBranchOpen(branch.openTime, branch.closeTime);

  return (
    <div
      className={`relative p-5 rounded-2xl border transition-all cursor-pointer ${
        selected
          ? "border-[#FFD700] bg-[#FFD700]/5"
          : "border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--border)]"
      }`}
      onClick={() => onSelect(branch)}
    >
      {/* Open/Closed badge */}
      <span
        className={`absolute top-4 right-4 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
          open ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"
        }`}
      >
        {open ? "Ochiq" : "Yopiq"}
      </span>

      <h3 className="text-[var(--text-primary)] font-bold text-lg pr-16 mb-3">{branch.nameUz}</h3>

      <div className="space-y-1.5 text-sm text-[var(--text-secondary)]">
        <div className="flex items-start gap-2">
          <MapPin size={14} className="mt-0.5 shrink-0 text-[var(--text-secondary)]" />
          <span>{branch.address}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone size={14} className="shrink-0 text-[var(--text-secondary)]" />
          <span>{branch.phone}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} className="shrink-0 text-[var(--text-secondary)]" />
          <span>
            {branch.openTime} – {branch.closeTime}
          </span>
        </div>
        {branch.distanceKm !== undefined && (
          <div className="text-[#FFD700]/80 font-medium pt-0.5">
            {branch.distanceKm < 1
              ? `${Math.round(branch.distanceKm * 1000)} m uzoqlikda`
              : `${branch.distanceKm.toFixed(1)} km uzoqlikda`}
          </div>
        )}
      </div>

      <Button
        className={`w-full mt-4 h-10 font-bold transition-colors ${
          selected
            ? "bg-[#FFD700] text-black hover:bg-[#FFC200]"
            : "bg-white/8 text-[var(--text-primary)] hover:bg-white/15 border border-[var(--border)]"
        }`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(branch);
        }}
      >
        {selected ? "Tanlangan ✓" : "Tanlash"}
      </Button>
    </div>
  );
}
