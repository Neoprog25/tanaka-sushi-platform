"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  RefreshCw,
  Clock,
  Truck,
  ShoppingBag,
  ChefHat,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus, DeliveryType, PaymentMethod } from "@/types";

interface WorkerOrder {
  id: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  note: string | null;
  createdAt: string;
  user: { name: string | null; phone: string | null; email: string | null } | null;
  items: {
    quantity: number;
    priceAtOrder: number;
    product: { nameUz: string; imageUrl: string | null } | null;
  }[];
  payment: { status: string; method: string } | null;
}

type Tab = "active" | "done";

const STATUS_META: Record<OrderStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING:    { label: "Yangi",          color: "text-amber-400  bg-amber-400/10  border-amber-400/20",  icon: <Clock size={12} /> },
  CONFIRMED:  { label: "Tasdiqlandi",    color: "text-blue-400   bg-blue-400/10   border-blue-400/20",   icon: <CheckCircle2 size={12} /> },
  PREPARING:  { label: "Tayyorlanmoqda", color: "text-orange-400 bg-orange-400/10 border-orange-400/20", icon: <ChefHat size={12} /> },
  DELIVERING: { label: "Yoʼlda",         color: "text-purple-400 bg-purple-400/10 border-purple-400/20", icon: <Truck size={12} /> },
  DELIVERED:  { label: "Yetkazildi",     color: "text-green-400  bg-green-400/10  border-green-400/20",  icon: <CheckCircle2 size={12} /> },
  CANCELLED:  { label: "Bekor qilindi",  color: "text-red-400    bg-red-400/10    border-red-400/20",    icon: <XCircle size={12} /> },
};

const NEXT_ACTION: Partial<Record<OrderStatus, { status: OrderStatus; label: string; cls: string }>> = {
  PENDING:    { status: "CONFIRMED",  label: "Tasdiqlash",        cls: "bg-blue-500   hover:bg-blue-400"   },
  CONFIRMED:  { status: "PREPARING",  label: "Tayyorlashni boshlash", cls: "bg-orange-500 hover:bg-orange-400" },
  PREPARING:  { status: "DELIVERING", label: "Yoʼlga chiqdi",     cls: "bg-purple-500 hover:bg-purple-400" },
  DELIVERING: { status: "DELIVERED",  label: "Yetkazildi",        cls: "bg-green-500  hover:bg-green-400"  },
};

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  return `${Math.floor(diff / 3600)}s`;
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${m.color}`}>
      {m.icon} {m.label}
    </span>
  );
}

function OrderCard({
  order,
  onAction,
  history = false,
}: {
  order: WorkerOrder;
  onAction: (orderId: string, status: OrderStatus) => void;
  history?: boolean;
}) {
  const next = NEXT_ACTION[order.status];
  const preview = order.items
    .slice(0, 2)
    .map((i) => `${i.product?.nameUz ?? "?"} ×${i.quantity}`)
    .join(", ");
  const extra = order.items.length > 2 ? ` +${order.items.length - 2}` : "";

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href={`/worker/orders/${order.id}`}
              className="text-[var(--text-primary)] font-bold text-sm hover:text-[#FFD700] transition-colors"
            >
              #{order.id.slice(-6).toUpperCase()}
            </Link>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-[var(--text-secondary)] text-xs mt-0.5">
            {history
              ? new Date(order.createdAt).toLocaleDateString("uz-UZ", {
                  day: "numeric", month: "short", year: "numeric",
                })
              : `${timeAgo(order.createdAt)} oldin`}{" "}
            · {order.deliveryType === "DELIVERY" ? "🛵 Yetkazish" : "🏪 Olib ketish"}
          </p>
        </div>
        <span className="text-[#FFD700] font-bold text-sm shrink-0">
          {formatPrice(order.totalAmount)}
        </span>
      </div>

      {/* Items preview */}
      <p className="text-[var(--text-secondary)] text-xs line-clamp-1">
        {preview}
        {extra && <span className="text-[var(--text-secondary)]">{extra}</span>}
      </p>

      {/* Customer */}
      {order.user && (
        <p className="text-[var(--text-secondary)] text-xs">
          👤 {order.user.name ?? "Noma'lum"}{" "}
          {order.user.phone && (
            <a href={`tel:${order.user.phone}`} className="text-[#FFD700]/70 hover:text-[#FFD700]">
              {order.user.phone}
            </a>
          )}
        </p>
      )}

      {/* Note */}
      {order.note && (
        <p className="text-[var(--text-secondary)] text-xs italic line-clamp-1">💬 {order.note}</p>
      )}

      {/* Actions */}
      {next && (
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onAction(order.id, next.status)}
            className={`flex-1 h-9 rounded-xl text-white text-xs font-bold transition-colors ${next.cls}`}
          >
            {next.label}
          </button>
          {(order.status === "PENDING" || order.status === "CONFIRMED") && (
            <button
              onClick={() => onAction(order.id, "CANCELLED")}
              className="h-9 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/20 transition-colors"
            >
              Bekor
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function WorkerOrdersPage() {
  const [tab, setTab] = useState<Tab>("active");
  const [orders, setOrders] = useState<WorkerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const prevPendingCount = useRef(0);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch(`/api/worker/orders?tab=${tab}`);
      if (!res.ok) return;
      const data: WorkerOrder[] = await res.json();
      setOrders(data);

      // Notify on new PENDING orders
      const pending = data.filter((o) => o.status === "PENDING").length;
      if (pending > prevPendingCount.current && prevPendingCount.current >= 0) {
        if (pending > prevPendingCount.current) {
          toast("🔔 Yangi buyurtma keldi!", { duration: 4000 });
        }
      }
      prevPendingCount.current = pending;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tab]);

  // Initial load
  useEffect(() => {
    setLoading(true);
    prevPendingCount.current = -1; // suppress toast on first load
    fetchOrders();
  }, [fetchOrders]);

  // Auto-refresh every 15s
  useEffect(() => {
    const id = setInterval(() => fetchOrders(true), 15_000);
    return () => clearInterval(id);
  }, [fetchOrders]);

  async function handleAction(orderId: string, status: OrderStatus) {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/worker/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "Xato yuz berdi");
        return;
      }
      // Optimistic: update the local order status
      setOrders((prev) =>
        tab === "active" && (status === "DELIVERED" || status === "CANCELLED")
          ? prev.filter((o) => o.id !== orderId)
          : prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } finally {
      setUpdating(null);
    }
  }

  // Group active orders by status for visual sectioning
  const sections: { status: OrderStatus; label: string }[] = [
    { status: "PENDING",    label: "Yangi buyurtmalar" },
    { status: "CONFIRMED",  label: "Tasdiqlangan" },
    { status: "PREPARING",  label: "Tayyorlanmoqda" },
    { status: "DELIVERING", label: "Yoʼlda" },
  ];

  const pendingCount = orders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      {/* Page header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[var(--text-primary)] font-black text-xl lg:text-2xl">Buyurtmalar</h1>
        <button
          onClick={() => fetchOrders()}
          disabled={refreshing}
          className="flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs transition-colors"
        >
          <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
          Yangilash
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setTab("active")}
          className={`relative px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
            tab === "active"
              ? "bg-[#FFD700] text-black border-[#FFD700]"
              : "text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border)]"
          }`}
        >
          Faol
          {pendingCount > 0 && tab === "active" && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("done")}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
            tab === "done"
              ? "bg-[#FFD700] text-black border-[#FFD700]"
              : "text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border)]"
          }`}
        >
          Tarix
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="text-[#FFD700] animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <ShoppingBag size={40} className="text-[var(--text-secondary)]" />
          <p className="text-[var(--text-secondary)] text-sm">
            {tab === "active" ? "Faol buyurtmalar yo'q" : "Tarixda buyurtmalar yo'q"}
          </p>
        </div>
      ) : tab === "active" ? (
        /* Sectioned active board */
        <div className="space-y-6">
          {sections.map(({ status }) => {
            const group = orders.filter((o) => o.status === status);
            if (group.length === 0) return null;
            return (
              <section key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <StatusBadge status={status} />
                  <span className="text-[var(--text-secondary)] text-xs">{group.length} ta</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {group.map((order) => (
                    <div key={order.id} className={updating === order.id ? "opacity-50 pointer-events-none" : ""}>
                      <OrderCard order={order} onAction={handleAction} />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* History list (completed / cancelled) */
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onAction={handleAction} history />
          ))}
        </div>
      )}
    </div>
  );
}
