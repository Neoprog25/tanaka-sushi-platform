"use client";

import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STEPS: { status: OrderStatus; label: string; icon: string }[] = [
  { status: "PENDING",    label: "Kutilmoqda",      icon: "🕐" },
  { status: "CONFIRMED",  label: "Tasdiqlandi",     icon: "✅" },
  { status: "PREPARING",  label: "Tayyorlanmoqda", icon: "👨‍🍳" },
  { status: "DELIVERING", label: "Yoʼlda",    icon: "🛵" },
  { status: "DELIVERED",  label: "Yetkazildi",     icon: "🎉" },
];

const ORDER: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERING", "DELIVERED"];

interface StatusProgressProps {
  status: OrderStatus;
}

export function StatusProgress({ status }: StatusProgressProps) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/8 border border-red-500/20">
        <span className="text-2xl">❌</span>
        <div>
          <p className="text-red-400 font-semibold">Buyurtma bekor qilindi</p>
          <p className="text-[var(--text-secondary)] text-sm">Buyurtma muvaffaqiyatsiz tugadi</p>
        </div>
      </div>
    );
  }

  const currentIdx = ORDER.indexOf(status);

  return (
    <div className="relative">
      {/* Connecting line */}
      <div className="absolute top-5 left-5 right-5 h-0.5 bg-white/8" />
      <div
        className="absolute top-5 left-5 h-0.5 bg-[#FFD700] transition-all duration-700"
        style={{
          width: currentIdx === 0 ? "0%" : `${(currentIdx / (STEPS.length - 1)) * 100}%`,
        }}
      />

      {/* Steps */}
      <div className="relative flex justify-between">
        {STEPS.map((step, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={step.status} className="flex flex-col items-center gap-2 w-14">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all duration-500",
                  done   && "bg-[#FFD700] border-[#FFD700] scale-90",
                  active && "bg-[#FFD700]/20 border-[#FFD700] scale-110 shadow-lg shadow-[#FFD700]/20",
                  !done && !active && "bg-[var(--bg-card)] border-[var(--border)]"
                )}
              >
                {done || active ? step.icon : (
                  <span className="text-[var(--text-secondary)] text-xs font-bold">{idx + 1}</span>
                )}
              </div>
              <p
                className={cn(
                  "text-[10px] text-center leading-tight",
                  active ? "text-[#FFD700] font-semibold" : done ? "text-[var(--text-secondary)]" : "text-[var(--text-secondary)]"
                )}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
