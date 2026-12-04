"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Loader2,
  ArrowLeft,
  MapPin,
  Phone,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatusProgress } from "@/components/order/status-progress";
import { OrderStatusBadge } from "@/components/order/order-status";
import { useOrderStatus } from "@/hooks/use-order-status";
import { formatPrice } from "@/lib/utils";
import { PublicShell } from "@/components/public-shell";
import type { OrderStatus, DeliveryType, PaymentMethod } from "@/types";

interface OrderItem {
  id: string;
  quantity: number;
  priceAtOrder: number;
  product: { nameUz: string; imageUrl: string | null } | null;
}

interface StatusHistoryEntry {
  id: string;
  status: OrderStatus;
  createdAt: string;
}

interface OrderDetail {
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
  branch: { nameUz: string; address: string; phone: string } | null;
  items: OrderItem[];
  statusHistory: StatusHistoryEntry[];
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

function ConnIndicator({ connected }: { connected: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border ${
        connected
          ? "text-green-400 bg-green-400/8 border-green-400/20"
          : "text-[var(--text-secondary)] bg-white/4 border-[var(--border)]"
      }`}
    >
      {connected ? <Wifi size={10} /> : <WifiOff size={10} />}
      {connected ? "Jonli" : "Ulanmoqda..."}
    </span>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const { status: authStatus } = useSession();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push(`/auth/login?callbackUrl=/orders/${id}`);
    }
  }, [authStatus, router, id]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    fetch(`/api/orders/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json() as Promise<OrderDetail>;
      })
      .then(setOrder)
      .catch(() => router.push("/orders"))
      .finally(() => setLoading(false));
  }, [authStatus, id, router]);

  const { status, connected } = useOrderStatus(
    id,
    order?.status ?? "PENDING"
  );

  const currentStatus = order ? status : "PENDING";

  async function cancelOrder() {
    if (!confirm("Buyurtmani bekor qilmoqchimisiz?")) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${id}/cancel`, { method: "DELETE" });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        toast.error(body.error ?? "Bekor qilib bo'lmadi");
        return;
      }
      toast.success("Buyurtma bekor qilindi");
    } finally {
      setCancelling(false);
    }
  }

  if (authStatus === "loading" || authStatus === "unauthenticated") return null;

  if (loading) {
    return (
      <PublicShell>
        <div className="flex justify-center py-32">
          <Loader2 size={32} className="text-[#FFD700] animate-spin" />
        </div>
      </PublicShell>
    );
  }

  if (!order) return null;

  const shortId = order.id.slice(-6).toUpperCase();

  return (
    <PublicShell>
      <div className="max-w-lg mx-auto px-4 py-6 pb-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/orders"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <ArrowLeft size={18} className="text-[var(--text-primary)]" />
          </Link>
          <div>
            <h1 className="text-[var(--text-primary)] font-black text-xl">#{shortId}</h1>
            <p className="text-[var(--text-secondary)] text-xs">
              {new Date(order.createdAt).toLocaleString("uz-UZ", {
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ConnIndicator connected={connected} />
            <OrderStatusBadge status={currentStatus} />
          </div>
        </div>

        {/* Status progress */}
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
          <StatusProgress status={currentStatus} />
        </section>

        {/* Items */}
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
          <p className="text-[var(--text-primary)] font-semibold mb-4">Buyurtma tarkibi</p>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/5 overflow-hidden shrink-0">
                  {item.product?.imageUrl ? (
                    <Image
                      src={item.product.imageUrl}
                      alt={item.product.nameUz}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl">
                      🍱
                    </div>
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

          <Separator className="bg-white/8 my-4" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Mahsulotlar</span>
              <span className="text-[var(--text-primary)]">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-green-400">Chegirma</span>
                <span className="text-green-400">
                  − {formatPrice(order.discountAmount)}
                </span>
              </div>
            )}
            <Separator className="bg-white/8" />
            <div className="flex justify-between font-bold text-base">
              <span className="text-[var(--text-primary)]">Jami</span>
              <span className="text-[#FFD700]">{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </section>

        {/* Details */}
        <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4 space-y-3">
          <p className="text-[var(--text-primary)] font-semibold mb-1">Ma&apos;lumotlar</p>

          <DetailRow label="Yetkazish" value={DELIVERY_LABELS[order.deliveryType]} />
          {order.deliveryAddress && (
            <DetailRow label="Manzil" value={order.deliveryAddress} />
          )}
          <DetailRow label="To'lov" value={PAYMENT_LABELS[order.paymentMethod]} />
          {order.note && <DetailRow label="Izoh" value={order.note} />}
        </section>

        {/* Branch */}
        {order.branch && (
          <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
            <p className="text-[var(--text-primary)] font-semibold mb-3">Filial</p>
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-sm">
                <MapPin size={14} className="text-[#FFD700] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[var(--text-primary)] font-medium">{order.branch.nameUz}</p>
                  <p className="text-[var(--text-secondary)] text-xs mt-0.5">{order.branch.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone size={14} className="text-[#FFD700] shrink-0" />
                <a
                  href={`tel:${order.branch.phone}`}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {order.branch.phone}
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Status history */}
        {order.statusHistory.length > 0 && (
          <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
            <p className="text-[var(--text-primary)] font-semibold mb-3">Holat tarixi</p>
            <div className="space-y-3">
              {order.statusHistory.map((h) => (
                <div key={h.id} className="flex items-center justify-between text-xs">
                  <OrderStatusBadge status={h.status} />
                  <span className="text-[var(--text-secondary)]">
                    {new Date(h.createdAt).toLocaleString("uz-UZ", {
                      hour: "2-digit",
                      minute: "2-digit",
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Cancel button */}
        {currentStatus === "PENDING" && (
          <Button
            variant="outline"
            onClick={cancelOrder}
            disabled={cancelling}
            className="w-full h-12 border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/15 hover:border-red-500/40 font-semibold gap-2"
          >
            {cancelling ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <X size={16} />
                Buyurtmani bekor qilish
              </>
            )}
          </Button>
        )}
      </div>
    </PublicShell>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-[var(--text-secondary)] shrink-0">{label}</span>
      <span className="text-[var(--text-primary)] text-right">{value}</span>
    </div>
  );
}
