"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import { Loader2, Save, ShoppingBag, LogOut, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OrderCard } from "@/components/order/order-card";
import { PublicShell } from "@/components/public-shell";
import { useTelegram } from "@/hooks/use-telegram";
import { useLang } from "@/contexts/lang-context";
import type { OrderStatus } from "@/types";

interface Profile {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
}

interface Order {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  branch: { nameUz: string } | null;
  items: { quantity: number; product: { nameUz: string; imageUrl: string | null } | null }[];
}

export default function ProfilePage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const { isTelegram, user: tgUser, initData } = useTelegram();
  const { t } = useLang();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Redirect only on the web; inside Telegram we offer in-place login.
    if (!isTelegram && authStatus === "unauthenticated") {
      router.push("/auth/login?callbackUrl=/profile");
    }
  }, [isTelegram, authStatus, router]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/orders").then((r) => r.json()),
    ])
      .then(([p, o]: [Profile, Order[]]) => {
        setProfile(p);
        setName(p?.name ?? "");
        setPhone(p?.phone ?? "");
        setOrders(Array.isArray(o) ? o : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authStatus]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() || null }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "Xato yuz berdi");
        return;
      }
      setProfile(body);
      toast.success("Saqlandi");
    } finally {
      setSaving(false);
    }
  }

  if (authStatus === "loading") {
    return (
      <PublicShell>
        <div className="flex justify-center py-32">
          <Loader2 size={32} className="text-[#FFD700] animate-spin" />
        </div>
      </PublicShell>
    );
  }

  // Not signed in — inside Telegram, offer auto-login; on web we're redirecting.
  if (authStatus === "unauthenticated") {
    if (!isTelegram) return null;
    return (
      <PublicShell>
        <div className="max-w-lg mx-auto px-4 py-16 flex flex-col items-center gap-5 text-center">
          <div className="w-16 h-16 rounded-full bg-[#FFD700]/15 flex items-center justify-center">
            <User size={28} className="text-[#FFD700]" aria-hidden="true" />
          </div>
          <p className="text-[var(--text-primary)] font-bold text-lg">
            {t("Hisobingizga kiring", "Войдите в аккаунт")}
          </p>
          <Button
            onClick={() => signIn("telegram-miniapp", { initData, redirect: false })}
            disabled={!initData}
            className="w-full h-11 bg-[#229ED9] hover:bg-[#1c8fc7] text-white font-bold"
          >
            {t("Telegram orqali kirish", "Войти через Telegram")}
          </Button>
        </div>
      </PublicShell>
    );
  }

  const avatarUrl = tgUser?.photo_url;
  const initial = (profile?.name ?? tgUser?.first_name ?? "U")[0]?.toUpperCase() ?? "U";

  return (
    <PublicShell>
      <div className="max-w-lg mx-auto px-4 py-6 pb-20">
        <h1 className="text-[var(--text-primary)] font-black text-2xl mb-6">Profil</h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="text-[#FFD700] animate-spin" />
          </div>
        ) : (
          <>
            {/* Identity */}
            <div className="flex items-center gap-4 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 mb-4">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt=""
                  className="w-14 h-14 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-[#FFD700] flex items-center justify-center shrink-0">
                  <span className="text-black font-black text-xl">{initial}</span>
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[var(--text-primary)] font-bold text-lg truncate">
                  {profile?.name ?? "—"}
                </p>
                <p className="text-[var(--text-secondary)] text-sm truncate">
                  {profile?.phone ?? profile?.email ?? "—"}
                </p>
              </div>
            </div>

            {/* My orders */}
            <Link href="/orders" className="block mb-6">
              <Button className="w-full h-11 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2">
                <ShoppingBag size={16} aria-hidden="true" />
                {t("Buyurtmalarim", "Мои заказы")}
              </Button>
            </Link>

            {/* Edit form */}
            <form
              onSubmit={handleSave}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 space-y-4 mb-8"
            >
              <p className="text-[var(--text-primary)] font-semibold text-sm">
                {t("Ma'lumotlarni tahrirlash", "Редактировать данные")}
              </p>
              <div className="space-y-1.5">
                <Label className="text-[var(--text-secondary)] text-xs">{t("Ism", "Имя")}</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[var(--text-secondary)] text-xs">{t("Telefon", "Телефон")}</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998901234567"
                  inputMode="tel"
                  className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] h-11"
                />
              </div>
              {profile?.email && (
                <div className="space-y-1.5">
                  <Label className="text-[var(--text-secondary)] text-xs">Email</Label>
                  <Input
                    value={profile.email}
                    disabled
                    className="bg-white/5 border-[var(--border)] text-[var(--text-secondary)] h-11"
                  />
                </div>
              )}
              <Button
                type="submit"
                disabled={saving}
                className="w-full h-11 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {t("Saqlash", "Сохранить")}
              </Button>
            </form>

            {/* Order history */}
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[var(--text-primary)] font-bold text-lg">
                {t("Buyurtmalar tarixi", "История заказов")}
              </h2>
              {orders.length > 0 && (
                <Link href="/orders" className="text-[#FFD700] text-sm hover:underline">
                  {t("Barchasi", "Все")}
                </Link>
              )}
            </div>
            {orders.length === 0 ? (
              <p className="text-[var(--text-secondary)] text-sm py-8 text-center">
                {t("Buyurtmalar yo'q", "Заказов нет")}
              </p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 5).map((o) => (
                  <OrderCard key={o.id} order={o} />
                ))}
              </div>
            )}

            {/* Sign out */}
            <Button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full h-11 mt-8 bg-transparent border border-red-400/30 text-red-400 hover:bg-red-400/10 font-semibold gap-2"
            >
              <LogOut size={16} aria-hidden="true" />
              {t("Chiqish", "Выход")}
            </Button>
          </>
        )}
      </div>
    </PublicShell>
  );
}
