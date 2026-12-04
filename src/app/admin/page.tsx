"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  ShoppingBag,
  Banknote,
  Zap,
  UserPlus,
  Package,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";

interface Stats {
  ordersToday: number;
  revenueToday: number;
  activeOrders: number;
  newUsersToday: number;
  totalProducts: number;
  totalOrders: number;
  ordersByStatus: Partial<Record<OrderStatus, number>>;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Yangi", CONFIRMED: "Tasdiqlangan", PREPARING: "Tayyorlanmoqda",
  DELIVERING: "Yoʼlda", DELIVERED: "Yetkazildi", CANCELLED: "Bekor",
};

const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING: "bg-amber-400", CONFIRMED: "bg-blue-400", PREPARING: "bg-orange-400",
  DELIVERING: "bg-purple-400", DELIVERED: "bg-green-400", CANCELLED: "bg-red-400",
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
        <Icon size={18} className="text-black" />
      </div>
      <p className="text-[var(--text-secondary)] text-xs mb-1">{label}</p>
      <p className="text-[var(--text-primary)] font-black text-2xl">{value}</p>
      {sub && <p className="text-[var(--text-secondary)] text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d: Stats) => setStats(d))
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

  const ALL_STATUSES: OrderStatus[] = [
    "PENDING", "CONFIRMED", "PREPARING", "DELIVERING", "DELIVERED", "CANCELLED",
  ];

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <h1 className="text-[var(--text-primary)] font-black text-2xl mb-6">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard
          icon={ShoppingBag}
          label="Bugungi buyurtmalar"
          value={stats.ordersToday}
          color="bg-[#FFD700]"
        />
        <StatCard
          icon={Banknote}
          label="Bugungi daromad"
          value={formatPrice(stats.revenueToday)}
          color="bg-green-400"
        />
        <StatCard
          icon={Zap}
          label="Faol buyurtmalar"
          value={stats.activeOrders}
          sub="hozir"
          color="bg-orange-400"
        />
        <StatCard
          icon={UserPlus}
          label="Yangi foydalanuvchilar"
          value={stats.newUsersToday}
          sub="bugun"
          color="bg-blue-400"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Orders by status */}
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[var(--text-primary)] font-semibold">Holat bo&apos;yicha</p>
            <Link
              href="/admin/orders"
              className="text-[var(--text-secondary)] hover:text-[#FFD700] text-xs flex items-center gap-1 transition-colors"
            >
              Barchasi <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {ALL_STATUSES.map((s) => {
              const count = stats.ordersByStatus[s] ?? 0;
              const pct = stats.totalOrders > 0 ? (count / stats.totalOrders) * 100 : 0;
              return (
                <div key={s}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text-secondary)]">{STATUS_LABELS[s]}</span>
                    <span className="text-[var(--text-primary)] font-medium">{count}</span>
                  </div>
                  <div className="h-1.5 bg-[var(--panel-hover)] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${STATUS_COLOR[s]} rounded-full transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick links */}
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
          <p className="text-[var(--text-primary)] font-semibold mb-4">Tezkor havolalar</p>
          <div className="space-y-2">
            {[
              { href: "/admin/orders?status=PENDING", label: "Yangi buyurtmalar", icon: ClipboardList, badge: stats.ordersByStatus["PENDING"] },
              { href: "/admin/products",   label: "Mahsulotlarni boshqarish", icon: Package, badge: stats.totalProducts },
              { href: "/admin/users",      label: "Foydalanuvchilar",         icon: UserPlus, badge: undefined },
              { href: "/admin/promos",     label: "Promokodlar",              icon: ClipboardList, badge: undefined },
            ].map(({ href, label, icon: Icon, badge }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--panel-hover)] transition-colors group"
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--panel-hover)] flex items-center justify-center shrink-0">
                  <Icon size={15} className="text-[var(--text-secondary)] group-hover:text-[#FFD700] transition-colors" />
                </div>
                <span className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] text-sm flex-1 transition-colors">
                  {label}
                </span>
                {badge !== undefined && (
                  <span className="text-[var(--text-secondary)] text-xs">{badge}</span>
                )}
                <ArrowRight size={13} className="text-[var(--text-secondary)] group-hover:text-[#FFD700] transition-colors" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
