"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { OrderStatusBadge } from "./order-status";
import type { OrderStatus } from "@/types";

interface OrderCardProps {
  order: {
    id: string;
    status: OrderStatus;
    totalAmount: number;
    createdAt: string;
    branch: { nameUz: string } | null;
    items: {
      quantity: number;
      product: { nameUz: string } | null;
    }[];
  };
}

export function OrderCard({ order }: OrderCardProps) {
  const preview = order.items
    .slice(0, 2)
    .map((i) => `${i.product?.nameUz ?? "Mahsulot"} ×${i.quantity}`)
    .join(", ");
  const extra = order.items.length > 2 ? ` +${order.items.length - 2} ta` : "";

  return (
    <Link
      href={`/orders/${order.id}`}
      className="block bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 hover:border-[var(--border)] transition-all"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-[var(--text-primary)] font-bold text-sm">
            #{order.id.slice(-6).toUpperCase()}
          </p>
          <p className="text-[var(--text-secondary)] text-xs mt-0.5">
            {new Date(order.createdAt).toLocaleString("uz-UZ", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <p className="text-[var(--text-secondary)] text-sm line-clamp-1">
        {preview}
        {extra && <span className="text-[var(--text-secondary)]">{extra}</span>}
      </p>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
        <span className="text-[var(--text-secondary)] text-xs">{order.branch?.nameUz}</span>
        <span className="text-[#FFD700] font-bold text-sm">
          {formatPrice(order.totalAmount)}
        </span>
      </div>
    </Link>
  );
}
