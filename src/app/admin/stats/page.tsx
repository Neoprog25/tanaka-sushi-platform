"use client";

import { useEffect, useState } from "react";
import { Loader2, TrendingUp, Store, Package } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface DayStats { date: string; revenue: number; orders: number; }
interface BranchStats { id: string; nameUz: string; orderCount: number; revenue: number; }
interface TopProduct { id: string; nameUz: string; imageUrl: string | null; price: number; totalSold: number; }

interface DetailedStats {
  revenueByDay: DayStats[];
  ordersByBranch: BranchStats[];
  topProducts: TopProduct[];
}

function Bar({ value, max, color = "bg-[#FFD700]" }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.max(2, (value / max) * 100) : 2;
  return (
    <div className="h-2 rounded-full bg-[var(--panel-hover)] overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function shortDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("uz-UZ", { day: "numeric", month: "short" });
}

export default function AdminStatsPage() {
  const [data, setData] = useState<DetailedStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats/detailed")
      .then((r) => r.json())
      .then((d: DetailedStats) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 size={28} className="text-[#FFD700] animate-spin" />
      </div>
    );
  }

  if (!data) return null;

  const maxRevenue = Math.max(...data.revenueByDay.map((d) => d.revenue), 1);
  const maxOrders  = Math.max(...data.revenueByDay.map((d) => d.orders), 1);
  const maxBranchRev = Math.max(...data.ordersByBranch.map((b) => b.revenue), 1);
  const maxSold = Math.max(...data.topProducts.map((p) => p.totalSold), 1);

  const totalRevenue7 = data.revenueByDay.reduce((s, d) => s + d.revenue, 0);
  const totalOrders7  = data.revenueByDay.reduce((s, d) => s + d.orders, 0);

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10 space-y-6">
      <div className="flex items-center gap-3">
        <TrendingUp size={22} className="text-[#FFD700]" />
        <h1 className="text-[var(--text-primary)] font-black text-2xl">Statistika</h1>
      </div>

      {/* 7-day summary cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4">
          <p className="text-[var(--text-secondary)] text-xs mb-1">7 kunlik daromad</p>
          <p className="text-[#FFD700] font-black text-xl">{formatPrice(totalRevenue7)}</p>
        </div>
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4">
          <p className="text-[var(--text-secondary)] text-xs mb-1">7 kunlik buyurtmalar</p>
          <p className="text-[var(--text-primary)] font-black text-xl">{totalOrders7}</p>
        </div>
      </div>

      {/* Revenue by day chart */}
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
        <p className="text-[var(--text-primary)] font-bold text-sm mb-4">So&apos;nggi 7 kun — Daromad</p>
        <div className="space-y-3">
          {data.revenueByDay.map((day) => (
            <div key={day.date}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[var(--text-secondary)] text-xs">{shortDate(day.date)}</span>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-secondary)] text-xs">{day.orders} ta</span>
                  <span className="text-[#FFD700] text-xs font-bold w-28 text-right">{formatPrice(day.revenue)}</span>
                </div>
              </div>
              <Bar value={day.revenue} max={maxRevenue} />
            </div>
          ))}
        </div>
      </div>

      {/* Orders by day chart */}
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
        <p className="text-[var(--text-primary)] font-bold text-sm mb-4">So&apos;nggi 7 kun — Buyurtmalar soni</p>
        <div className="space-y-3">
          {data.revenueByDay.map((day) => (
            <div key={day.date}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[var(--text-secondary)] text-xs">{shortDate(day.date)}</span>
                <span className="text-[var(--text-primary)] text-xs font-bold">{day.orders}</span>
              </div>
              <Bar value={day.orders} max={maxOrders} color="bg-blue-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Orders & revenue by branch */}
      {data.ordersByBranch.length > 0 && (
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Store size={16} className="text-[#FFD700]" />
            <p className="text-[var(--text-primary)] font-bold text-sm">Filiallari bo&apos;yicha</p>
          </div>
          <div className="space-y-4">
            {data.ordersByBranch.map((branch) => (
              <div key={branch.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[var(--text-primary)] text-sm font-medium">{branch.nameUz}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-[var(--text-secondary)] text-xs">{branch.orderCount} ta buyurtma</span>
                    <span className="text-[#FFD700] text-xs font-bold w-28 text-right">{formatPrice(branch.revenue)}</span>
                  </div>
                </div>
                <Bar value={branch.revenue} max={maxBranchRev} color="bg-teal-400" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top products */}
      {data.topProducts.length > 0 && (
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Package size={16} className="text-[#FFD700]" />
            <p className="text-[var(--text-primary)] font-bold text-sm">Top 5 mahsulot</p>
          </div>
          <div className="space-y-4">
            {data.topProducts.map((product, i) => (
              <div key={product.id} className="flex items-center gap-4">
                <span className="text-[var(--text-secondary)] font-black text-xl w-6 text-center shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[var(--text-primary)] text-sm font-medium truncate pr-4">{product.nameUz}</span>
                    <span className="text-[var(--text-secondary)] text-xs shrink-0">{product.totalSold} ta</span>
                  </div>
                  <Bar value={product.totalSold} max={maxSold} color="bg-purple-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
