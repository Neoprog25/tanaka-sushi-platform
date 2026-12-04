"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  ShoppingBag,
  Zap,
  CheckCircle2,
  Banknote,
  ArrowRight,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/order/order-status";
import type { OrderStatus } from "@/types";

interface RecentOrder {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: { quantity: number; product: { nameUz: string } | null }[];
  user: { name: string | null; phone: string | null } | null;
}

interface Stats {
  ordersToday: number;
  activeOrders: number;
  deliveredToday: number;
  revenueToday: number;
  recentOrders: RecentOrder[];
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
        <Icon size={18} className="text-black" />
      </div>
      <p className="text-[var(--text-secondary)] text-xs mb-1">{label}</p>
      <p className="text-[var(--text-primary)] font-black text-2xl">{value}</p>
    </div>
  );
}

export default function WorkerDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/worker/stats")
      .then((r) => r.json())
      .then((d: Stats) => setStats(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <Loader2 size={28} className="text-[#FFD700] animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <h1 className="text-[var(--text-primary)] font-black text-2xl mb-6">Dashboard</h1>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard
          icon={ShoppingBag}
          label="Bugungi buyurtmalar"
          value={stats.ordersToday}
          color="bg-[#FFD700]"
        />
        <StatCard
          icon={Zap}
          label="Faol buyurtmalar"
          value={stats.activeOrders}
          color="bg-orange-400"
        />
        <StatCard
          icon={CheckCircle2}
          label="Yetkazilgan (bugun)"
          value={stats.deliveredToday}
          color="bg-green-400"
        />
        <StatCard
          icon={Banknote}
          label="Bugungi daromad"
          value={formatPrice(stats.revenueToday)}
          color="bg-blue-400"
        />
      </div>

      {/* Recent orders */}
      <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[var(--text-primary)] font-semibold">So&apos;nggi buyurtmalar</p>
          <Link
            href="/worker/orders"
            className="text-[var(--text-secondary)] hover:text-[#FFD700] text-xs flex items-center gap-1 transition-colors"
          >
            Barcha buyurtmalar <ArrowRight size={12} />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="text-[var(--text-secondary)] text-sm text-center py-8">
            Buyurtmalar yo&apos;q
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {stats.recentOrders.map((order) => {
              const preview = order.items
                .slice(0, 2)
                .map((i) => `${i.product?.nameUz ?? "Mahsulot"} ×${i.quantity}`)
                .join(", ");
              const extra = order.items.length > 2 ? ` +${order.items.length - 2}` : "";
              return (
                <Link
                  key={order.id}
                  href={`/worker/orders/${order.id}`}
                  className="flex items-center gap-3 py-3 hover:bg-[var(--panel-hover)] -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--text-primary)] font-bold text-sm">
                        #{order.id.slice(-6).toUpperCase()}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-[var(--text-secondary)] text-xs truncate mt-0.5">
                      {preview}
                      {extra}
                    </p>
                  </div>
                  <span className="text-[#FFD700] font-bold text-sm shrink-0">
                    {formatPrice(order.totalAmount)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
