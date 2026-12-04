"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderCard } from "@/components/order/order-card";
import { PublicShell } from "@/components/public-shell";
import { useTelegram } from "@/hooks/use-telegram";
import { useLang } from "@/contexts/lang-context";
import type { OrderStatus } from "@/types";

interface Order {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  branch: { nameUz: string } | null;
  items: {
    quantity: number;
    product: { nameUz: string; imageUrl: string | null } | null;
  }[];
}

export default function OrdersPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const { isTelegram, webApp } = useTelegram();
  const { t } = useLang();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/auth/login?callbackUrl=/orders");
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data: Order[]) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authStatus]);

  // Telegram native back button → go back.
  useEffect(() => {
    if (!isTelegram || !webApp) return;
    const bb = webApp.BackButton;
    const handler = () => router.back();
    bb.show();
    bb.onClick(handler);
    return () => {
      bb.offClick(handler);
      bb.hide();
    };
  }, [isTelegram, webApp, router]);

  if (authStatus === "loading" || authStatus === "unauthenticated") return null;

  return (
    <PublicShell>
      <div className="max-w-lg mx-auto px-4 py-6">
        <h1 className="text-[var(--text-primary)] font-black text-2xl mb-6">
          {t("Buyurtmalarim", "Мои заказы")}
        </h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="text-[#FFD700] animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center gap-5 py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
              <ShoppingBag size={36} className="text-[var(--text-secondary)]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[var(--text-primary)] font-bold text-xl">
                {t("Hali buyurtma yo'q", "Заказов пока нет")}
              </p>
              <p className="text-[var(--text-secondary)] text-sm mt-1">
                {t("Birinchi buyurtmangizni bering", "Сделайте первый заказ")}
              </p>
            </div>
            <Link href="/menu">
              <Button className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2">
                <UtensilsCrossed size={16} aria-hidden="true" />
                {t("Menyu ko'rish", "Смотреть меню")}
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
