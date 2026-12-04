"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Phone,
  MapPin,
  MessageSquare,
  ChefHat,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatusProgress } from "@/components/order/status-progress";
import { useOrderStatus } from "@/hooks/use-order-status";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus, DeliveryType, PaymentMethod } from "@/types";

interface OrderItem {
  id: string;
  quantity: number;
  priceAtOrder: number;
  product: { nameUz: string; imageUrl: string | null } | null;
}

interface WorkerOrderDetail {
  id: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  deliveryAddress: string | null;
  paymentMethod: PaymentMethod;
  note: string | null;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  createdAt: string;
  user: { name: string | null; phone: string | null; email: string | null } | null;
  branch: { nameUz: string; address: string; phone: string } | null;
  items: OrderItem[];
  statusHistory: { id: string; status: OrderStatus; createdAt: string }[];
  payment: { status: string; method: string } | null;
}

const DELIVERY_LABELS: Record<DeliveryType, string> = {
  DELIVERY: "Yetkazib berish",
  PICKUP: "O'zim olib ketaman",
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  CLICK: "Click",
  PAYME: "Payme",
  CARD: "Bank kartasi",
  CASH: "Naqd pul",
};

const STATUS_ACTIONS: Partial<Record<OrderStatus, {
  next: OrderStatus;
  label: string;
  icon: React.ReactNode;
  cls: string;
}>> = {
  PENDING:    { next: "CONFIRMED",  label: "Tasdiqlash",            icon: <CheckCircle2 size={16} />, cls: "bg-blue-500 hover:bg-blue-400 text-white" },
  CONFIRMED:  { next: "PREPARING",  label: "Tayyorlashni boshlash", icon: <ChefHat size={16} />,      cls: "bg-orange-500 hover:bg-orange-400 text-white" },
  PREPARING:  { next: "DELIVERING", label: "Yoʼlga chiqdi",         icon: <Truck size={16} />,        cls: "bg-purple-500 hover:bg-purple-400 text-white" },
  DELIVERING: { next: "DELIVERED",  label: "Yetkazildi ✓",          icon: <CheckCircle2 size={16} />, cls: "bg-green-500 hover:bg-green-400 text-white" },
};

function StatusChip({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, string> = {
    PENDING:    "text-amber-400 bg-amber-400/10 border-amber-400/20",
    CONFIRMED:  "text-blue-400 bg-blue-400/10 border-blue-400/20",
    PREPARING:  "text-orange-400 bg-orange-400/10 border-orange-400/20",
    DELIVERING: "text-purple-400 bg-purple-400/10 border-purple-400/20",
    DELIVERED:  "text-green-400 bg-green-400/10 border-green-400/20",
    CANCELLED:  "text-red-400 bg-red-400/10 border-red-400/20",
  };
  const labels: Record<OrderStatus, string> = {
    PENDING: "Yangi", CONFIRMED: "Tasdiqlandi", PREPARING: "Tayyorlanmoqda",
    DELIVERING: "Yoʼlda", DELIVERED: "Yetkazildi", CANCELLED: "Bekor qilindi",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${map[status]}`}>
      {labels[status]}
    </span>
  );
}

export default function WorkerOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const [order, setOrder] = useState<WorkerOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json() as Promise<WorkerOrderDetail>;
      })
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const { status } = useOrderStatus(id, order?.status ?? "PENDING");

  async function updateStatus(nextStatus: OrderStatus) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/worker/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "Xato yuz berdi");
        return;
      }
      setOrder((prev) => prev ? { ...prev, status: nextStatus } : prev);
      toast.success(`Holat yangilandi: ${nextStatus}`);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <Loader2 size={28} className="text-[#FFD700] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center gap-4 py-32 text-center">
        <p className="text-[var(--text-secondary)]">Buyurtma topilmadi</p>
        <Link href="/worker/orders" className="text-[#FFD700] text-sm hover:underline">
          ← Orqaga
        </Link>
      </div>
    );
  }

  const liveStatus = status;
  const action = STATUS_ACTIONS[liveStatus];
  const canCancel = liveStatus === "PENDING" || liveStatus === "CONFIRMED";
  const shortId = order.id.slice(-6).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto p-4 lg:p-6 pb-28 lg:pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/worker/orders"
          className="w-9 h-9 rounded-full bg-[var(--panel-hover)] hover:bg-[var(--panel-hover)] flex items-center justify-center transition-colors"
        >
          <ArrowLeft size={18} className="text-[var(--text-primary)]" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[var(--text-primary)] font-black text-xl">#{shortId}</h1>
            <StatusChip status={liveStatus} />
          </div>
          <p className="text-[var(--text-secondary)] text-xs mt-0.5">
            {new Date(order.createdAt).toLocaleString("uz-UZ", {
              day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      {/* Progress */}
      <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
        <StatusProgress status={liveStatus} />
      </section>

      {/* Status actions */}
      {(action || canCancel) && (
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 mb-4 flex gap-3">
          {action && (
            <Button
              onClick={() => updateStatus(action.next)}
              disabled={updating}
              className={`flex-1 h-11 font-bold gap-2 ${action.cls}`}
            >
              {updating ? <Loader2 size={16} className="animate-spin" /> : <>{action.icon} {action.label}</>}
            </Button>
          )}
          {canCancel && (
            <Button
              onClick={() => updateStatus("CANCELLED")}
              disabled={updating}
              variant="outline"
              className="h-11 px-4 border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/15 hover:border-red-500/40 font-semibold gap-2"
            >
              <XCircle size={16} />
              Bekor
            </Button>
          )}
        </section>
      )}

      {/* Customer */}
      {order.user && (
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
          <p className="text-[var(--text-primary)] font-semibold mb-3">Mijoz</p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-[var(--text-secondary)] w-5 text-center">👤</span>
              <span className="text-[var(--text-primary)]">{order.user.name ?? "Noma'lum"}</span>
            </div>
            {order.user.phone && (
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#FFD700] shrink-0" />
                <a href={`tel:${order.user.phone}`} className="text-[#FFD700] hover:underline">
                  {order.user.phone}
                </a>
              </div>
            )}
            {order.user.email && (
              <div className="flex items-center gap-2">
                <span className="text-[var(--text-secondary)] w-4 text-xs">@</span>
                <span className="text-[var(--text-secondary)]">{order.user.email}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Delivery info */}
      <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4 space-y-2.5 text-sm">
        <p className="text-[var(--text-primary)] font-semibold mb-1">Yetkazish ma&apos;lumotlari</p>
        <InfoRow label="Turi" value={DELIVERY_LABELS[order.deliveryType]} />
        {order.deliveryAddress && (
          <div className="flex gap-2 items-start">
            <MapPin size={14} className="text-[#FFD700] mt-0.5 shrink-0" />
            <span className="text-[var(--text-primary)]">{order.deliveryAddress}</span>
          </div>
        )}
        <InfoRow label="To'lov" value={PAYMENT_LABELS[order.paymentMethod]} />
        {order.note && (
          <div className="flex gap-2 items-start pt-1">
            <MessageSquare size={14} className="text-[#FFD700] mt-0.5 shrink-0" />
            <span className="text-[var(--text-secondary)] italic">{order.note}</span>
          </div>
        )}
      </section>

      {/* Items */}
      <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
        <p className="text-[var(--text-primary)] font-semibold mb-4">Buyurtma tarkibi</p>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[var(--panel-hover)] overflow-hidden shrink-0">
                {item.product?.imageUrl ? (
                  <Image
                    src={item.product.imageUrl}
                    alt={item.product.nameUz}
                    width={44}
                    height={44}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg">🍱</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[var(--text-primary)] text-sm font-medium truncate">
                  {item.product?.nameUz ?? "Mahsulot"}
                </p>
                <p className="text-[var(--text-secondary)] text-xs">
                  {formatPrice(item.priceAtOrder)} × {item.quantity}
                </p>
              </div>
              <span className="text-[var(--text-primary)] text-sm font-semibold shrink-0">
                {formatPrice(item.priceAtOrder * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <Separator className="bg-[var(--panel-hover)] my-4" />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Mahsulotlar</span>
            <span className="text-[var(--text-primary)]">{formatPrice(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-green-400">Chegirma</span>
              <span className="text-green-400">− {formatPrice(order.discountAmount)}</span>
            </div>
          )}
          <Separator className="bg-[var(--panel-hover)]" />
          <div className="flex justify-between font-bold text-base">
            <span className="text-[var(--text-primary)]">Jami</span>
            <span className="text-[#FFD700]">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </section>

      {/* Status history */}
      {order.statusHistory.length > 0 && (
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
          <p className="text-[var(--text-primary)] font-semibold mb-3">Holat tarixi</p>
          <div className="space-y-2">
            {order.statusHistory.map((h) => (
              <div key={h.id} className="flex items-center gap-3 text-xs">
                <Clock size={11} className="text-[var(--text-secondary)] shrink-0" />
                <StatusChip status={h.status} />
                <span className="text-[var(--text-secondary)] ml-auto">
                  {new Date(h.createdAt).toLocaleString("uz-UZ", {
                    hour: "2-digit", minute: "2-digit", day: "numeric", month: "short",
                  })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className="text-[var(--text-primary)] text-right">{value}</span>
    </div>
  );
}
