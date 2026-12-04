"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus, DeliveryType, PaymentMethod } from "@/types";

interface AdminOrder {
  id: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  createdAt: string;
  user: { name: string | null; phone: string | null; email: string | null } | null;
  branch: { nameUz: string } | null;
  items: { quantity: number; priceAtOrder: number }[];
}

const STATUSES: { value: OrderStatus | "ALL"; label: string }[] = [
  { value: "ALL",       label: "Barchasi" },
  { value: "PENDING",   label: "Yangi" },
  { value: "CONFIRMED", label: "Tasdiqlangan" },
  { value: "PREPARING", label: "Tayyorlanmoqda" },
  { value: "DELIVERING",label: "Yoʼlda" },
  { value: "DELIVERED", label: "Yetkazildi" },
  { value: "CANCELLED", label: "Bekor" },
];

const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING:    "text-amber-400  bg-amber-400/10  border-amber-400/20",
  CONFIRMED:  "text-blue-400   bg-blue-400/10   border-blue-400/20",
  PREPARING:  "text-orange-400 bg-orange-400/10 border-orange-400/20",
  DELIVERING: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  DELIVERED:  "text-green-400  bg-green-400/10  border-green-400/20",
  CANCELLED:  "text-red-400    bg-red-400/10    border-red-400/20",
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "CONFIRMED", CONFIRMED: "PREPARING",
  PREPARING: "DELIVERING", DELIVERING: "DELIVERED",
};

function AdminOrdersContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const statusFilter = (searchParams.get("status") as OrderStatus | null) ?? null;

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  function setStatus(status: OrderStatus | "ALL") {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") params.delete("status");
    else params.set("status", status);
    router.push(`/admin/orders?${params}`);
  }

  async function advanceStatus(orderId: string, nextStatus: OrderStatus) {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/worker/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const body = await res.json();
        toast.error(body.error ?? "Xato");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
    } finally {
      setUpdating(null);
    }
  }

  const activeStatus = statusFilter ?? "ALL";

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <h1 className="text-[var(--text-primary)] font-black text-2xl mb-5">Buyurtmalar</h1>

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap mb-5">
        {STATUSES.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setStatus(value)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              activeStatus === value
                ? "bg-[#FFD700] text-black border-[#FFD700]"
                : "text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={24} className="text-[#FFD700] animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <p className="text-center text-[var(--text-secondary)] py-20 text-sm">Buyurtmalar topilmadi</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="text-left text-[var(--text-secondary)] text-xs border-b border-[var(--border)]">
                <th className="pb-3 pr-4 font-medium">ID</th>
                <th className="pb-3 pr-4 font-medium">Mijoz</th>
                <th className="pb-3 pr-4 font-medium">Filial</th>
                <th className="pb-3 pr-4 font-medium">Holat</th>
                <th className="pb-3 pr-4 font-medium">Yetkazish</th>
                <th className="pb-3 pr-4 font-medium">Summa</th>
                <th className="pb-3 pr-4 font-medium">Sana</th>
                <th className="pb-3 font-medium">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {orders.map((order) => {
                const next = NEXT_STATUS[order.status];
                return (
                  <tr key={order.id} className="text-sm">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/worker/orders/${order.id}`}
                        className="text-[#FFD700] font-bold hover:underline flex items-center gap-1"
                      >
                        #{order.id.slice(-6).toUpperCase()}
                        <ExternalLink size={10} />
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="text-[var(--text-primary)] text-xs font-medium">
                        {order.user?.name ?? "—"}
                      </p>
                      <p className="text-[var(--text-secondary)] text-[11px]">
                        {order.user?.phone ?? order.user?.email ?? ""}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-secondary)] text-xs">
                      {order.branch?.nameUz ?? "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_COLOR[order.status]}`}
                      >
                        {STATUSES.find((s) => s.value === order.status)?.label}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-secondary)] text-xs">
                      {order.deliveryType === "DELIVERY" ? "🛵" : "🏪"}
                    </td>
                    <td className="py-3 pr-4 text-[#FFD700] font-bold text-xs">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-secondary)] text-xs whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleString("uz-UZ", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3">
                      {updating === order.id ? (
                        <Loader2 size={14} className="text-[#FFD700] animate-spin" />
                      ) : next ? (
                        <button
                          onClick={() => advanceStatus(order.id, next)}
                          className="text-[11px] px-2 py-1 rounded-lg bg-[var(--panel-hover)] hover:bg-[var(--panel-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                        >
                          → {STATUSES.find((s) => s.value === next)?.label}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>}>
      <AdminOrdersContent />
    </Suspense>
  );
}
