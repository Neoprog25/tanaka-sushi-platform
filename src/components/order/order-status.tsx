"use client";

import { useLang } from "@/contexts/lang-context";
import type { OrderStatus } from "@/types";

const CONFIG: Record<OrderStatus, { uz: string; ru: string; cls: string }> = {
  PENDING:    { uz: "Kutilmoqda",     ru: "Ожидает",       cls: "bg-amber-400/10  text-amber-400  border-amber-400/20"  },
  CONFIRMED:  { uz: "Tasdiqlandi",    ru: "Подтверждён",   cls: "bg-blue-400/10   text-blue-400   border-blue-400/20"   },
  PREPARING:  { uz: "Tayyorlanmoqda", ru: "Готовится",     cls: "bg-orange-400/10 text-orange-400 border-orange-400/20" },
  DELIVERING: { uz: "Yoʼlda",         ru: "В пути",        cls: "bg-purple-400/10 text-purple-400 border-purple-400/20" },
  DELIVERED:  { uz: "Yetkazildi",     ru: "Доставлен",     cls: "bg-green-400/10  text-green-400  border-green-400/20"  },
  CANCELLED:  { uz: "Bekor qilindi",  ru: "Отменён",       cls: "bg-red-400/10    text-red-400    border-red-400/20"    },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useLang();
  const { uz, ru, cls } = CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cls}`}>
      {t(uz, ru)}
    </span>
  );
}
