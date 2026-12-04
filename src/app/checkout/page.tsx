"use client";

// Checkout uses plain useState form management (no react-hook-form) — see commit history.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2, MapPin, Tag, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { BranchSelectModal } from "@/components/branch/branch-select-modal";
import { useCart } from "@/hooks/use-cart";
import { useBranch } from "@/hooks/use-branch";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { PublicShell } from "@/components/public-shell";
import { useLang } from "@/contexts/lang-context";

type DeliveryType = "DELIVERY" | "PICKUP";
type PaymentMethod = "CLICK" | "PAYME" | "CARD" | "CASH";

const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: "CLICK",  label: "Click",        icon: "💳" },
  { value: "PAYME",  label: "Payme",        icon: "💳" },
  { value: "CARD",   label: "Bank kartasi", icon: "🏦" },
  { value: "CASH",   label: "Naqd pul",     icon: "💵" },
];

interface PromoResult {
  code: string;
  promoCodeId: string;
  discountAmount: number;
}

export default function CheckoutPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const { t } = useLang();
  const { items, totalPrice } = useCart();
  const clearCart = useCartStore((s) => s.clearCart);
  const { selectedBranch } = useBranch();
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const orderPlaced = useRef(false);
  const [mounted, setMounted] = useState(false);

  // Form state
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("DELIVERY");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Promo state
  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promo, setPromo] = useState<PromoResult | null>(null);

  // Geolocation state
  const [geoLoading, setGeoLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/auth/login?callbackUrl=/checkout");
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (mounted && items.length === 0 && !orderPlaced.current) {
      router.push("/cart");
    }
  }, [mounted, items.length, router]);

  const handleGeolocate = useCallback(async () => {
    if (!navigator.geolocation) {
      toast.error("Joylashuv aniqlanmadi, manzilni qo'lda kiriting");
      return;
    }
    setGeoLoading(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        })
      );
      const { latitude, longitude } = position.coords;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=uz`,
        { headers: { "User-Agent": "TanakaSushiApp/1.0" } }
      );
      if (!res.ok) throw new Error("geocode failed");
      const data = await res.json();
      const addr = data.address ?? {};
      const parts = [
        addr.road ?? addr.pedestrian ?? addr.footway,
        addr.house_number,
        addr.suburb ?? addr.city_district ?? addr.neighbourhood,
      ].filter(Boolean) as string[];
      const address = parts.join(", ") || (data.display_name as string) || "";
      setDeliveryAddress(address);
      setFieldErrors((prev) => ({ ...prev, deliveryAddress: "" }));
    } catch {
      toast.error("Joylashuv aniqlanmadi, manzilni qo'lda kiriting");
    } finally {
      setGeoLoading(false);
    }
  }, []);

  async function validatePromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoLoading(true);
    try {
      const res = await fetch(
        `/api/promo/validate?code=${encodeURIComponent(code)}&subtotal=${totalPrice}`
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
        return;
      }
      setPromo({ code, promoCodeId: data.promoCodeId, discountAmount: data.discountAmount });
      toast.success(`Chegirma: ${formatPrice(data.discountAmount)}`);
    } finally {
      setPromoLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validate
    const errors: Record<string, string> = {};
    if (deliveryType === "DELIVERY" && !deliveryAddress.trim()) {
      errors.deliveryAddress = "Yetkazish manzilini kiriting";
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    if (!selectedBranch) {
      setBranchModalOpen(true);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: selectedBranch.id,
          deliveryType,
          deliveryAddress: deliveryType === "DELIVERY" ? deliveryAddress : null,
          paymentMethod,
          promoCodeId: promo?.promoCodeId ?? null,
          note: note.trim() || null,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            priceAtOrder: i.price,
          })),
        }),
      });

      const body = await res.json();

      if (!res.ok) {
        toast.error(body.error ?? "Xato yuz berdi");
        return;
      }

      orderPlaced.current = true;
      clearCart();

      if (body.paymentUrl) {
        window.location.href = body.paymentUrl;
      } else {
        router.push(`/orders/${body.orderId}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const discountAmount = promo?.discountAmount ?? 0;
  const total = Math.max(0, totalPrice - discountAmount);

  if (!mounted || authStatus === "loading") return null;
  if (authStatus === "unauthenticated" || items.length === 0) return null;

  return (
    <PublicShell>
      <div className="max-w-lg mx-auto px-4 py-6 pb-40">
        <h1 className="text-[var(--text-primary)] font-black text-2xl mb-6">{t("Buyurtma berish", "Оформить заказ")}</h1>

        {/* Branch */}
        <section className="mb-5">
          <Label className="text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-2 block">
            Filial
          </Label>
          <button
            type="button"
            onClick={() => setBranchModalOpen(true)}
            className="w-full flex items-center gap-3 p-4 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl hover:border-[var(--border)] transition-colors text-left"
          >
            <MapPin size={16} className="text-[#FFD700] shrink-0" />
            <span className="flex-1 text-sm font-medium text-[var(--text-primary)] truncate">
              {selectedBranch ? selectedBranch.nameUz : "Filialni tanlang"}
            </span>
            <ChevronDown size={14} className="text-[var(--text-secondary)] shrink-0" />
          </button>
        </section>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Delivery type */}
          <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
            <p className="text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-4">
              Yetkazish turi
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(["DELIVERY", "PICKUP"] as const).map((type) => (
                <label
                  key={type}
                  className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border cursor-pointer transition-all ${
                    deliveryType === type
                      ? "border-[#FFD700] bg-[#FFD700]/8"
                      : "border-[var(--border)] hover:border-[var(--border)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    value={type}
                    checked={deliveryType === type}
                    onChange={() => setDeliveryType(type)}
                    className="sr-only"
                  />
                  <span className="text-2xl">{type === "DELIVERY" ? "🛵" : "🏪"}</span>
                  <span
                    className={`text-sm font-semibold ${
                      deliveryType === type ? "text-[#FFD700]" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {type === "DELIVERY" ? t("Yetkazib berish", "Доставка") : t("Olib ketish", "Самовывоз")}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Delivery address */}
          {deliveryType === "DELIVERY" && (
            <div className="space-y-2">
              <Label className="text-[var(--text-secondary)] text-sm font-medium">Yetkazish manzili</Label>
              <div className="relative">
                <Input
                  placeholder="Ko'cha, uy raqami, kvartira..."
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (e.target.value.trim()) setFieldErrors((prev) => ({ ...prev, deliveryAddress: "" }));
                  }}
                  className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FFD700] h-12 pr-[200px]"
                />
                <button
                  type="button"
                  onClick={handleGeolocate}
                  disabled={geoLoading}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 h-8 px-2.5 bg-[#FFD700] hover:bg-[#FFC200] disabled:opacity-50 text-black text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap"
                >
                  {geoLoading ? (
                    <Loader2 size={11} className="animate-spin" />
                  ) : (
                    <MapPin size={11} />
                  )}
                  Joylashuvimni aniqlash
                </button>
              </div>
              {fieldErrors.deliveryAddress && (
                <p className="text-red-400 text-xs">{fieldErrors.deliveryAddress}</p>
              )}
            </div>
          )}

          {/* Payment method */}
          <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5">
            <p className="text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-4">
              To&apos;lov usuli
            </p>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => (
                <label
                  key={pm.value}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === pm.value
                      ? "border-[#FFD700] bg-[#FFD700]/8"
                      : "border-[var(--border)] hover:border-[var(--border)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={pm.value}
                    checked={paymentMethod === pm.value}
                    onChange={() => setPaymentMethod(pm.value)}
                    className="sr-only"
                  />
                  <span className="text-lg">{pm.icon}</span>
                  <span
                    className={`text-sm font-medium ${
                      paymentMethod === pm.value ? "text-[#FFD700]" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {pm.label}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Promo code */}
          <div>
            <Label className="text-[var(--text-secondary)] text-sm font-medium mb-2 block">
              Promokod
            </Label>
            {promo ? (
              <div className="flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                <Tag size={16} className="text-green-400 shrink-0" />
                <span className="text-green-400 text-sm font-semibold flex-1">
                  {promo.code} — {formatPrice(promo.discountAmount)} chegirma
                </span>
                <button
                  type="button"
                  onClick={() => { setPromo(null); setPromoInput(""); }}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-secondary)]"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder="PROMO2024"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FFD700] h-11 uppercase"
                />
                <Button
                  type="button"
                  onClick={validatePromo}
                  disabled={!promoInput || promoLoading}
                  className="h-11 bg-white/8 hover:bg-white/15 text-[var(--text-primary)] border border-[var(--border)] font-semibold shrink-0"
                >
                  {promoLoading ? <Loader2 size={16} className="animate-spin" /> : "Tekshirish"}
                </Button>
              </div>
            )}
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label className="text-[var(--text-secondary)] text-sm font-medium">
              Izoh <span className="text-[var(--text-secondary)] font-normal">(ixtiyoriy)</span>
            </Label>
            <Textarea
              placeholder="Maxsus so'rovlar, eshik kodi..."
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FFD700] resize-none"
            />
          </div>

          {/* Order summary */}
          <section className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
            <p className="text-[var(--text-primary)] font-semibold mb-1">Buyurtma</p>
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)] truncate flex-1 pr-3">
                  {item.nameUz} ×{item.quantity}
                </span>
                <span className="text-[var(--text-primary)] shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <Separator className="bg-white/8" />
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-secondary)]">{t("Mahsulotlar", "Продукты")}</span>
              <span className="text-[var(--text-primary)]">{formatPrice(totalPrice)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green-400">Chegirma</span>
                <span className="text-green-400">− {formatPrice(discountAmount)}</span>
              </div>
            )}
            <Separator className="bg-white/8" />
            <div className="flex justify-between font-bold text-base">
              <span className="text-[var(--text-primary)]">{t("Jami", "Итого")}</span>
              <span className="text-[#FFD700]">{formatPrice(total)}</span>
            </div>
          </section>

          {/* Sticky submit */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-[var(--bg-primary)] backdrop-blur-md border-t border-[var(--border)] z-20">
            <div className="max-w-lg mx-auto">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-14 bg-[#FFD700] hover:bg-[#FFC200] text-black font-black text-base transition-colors shadow-xl shadow-[#FFD700]/15"
              >
                {isSubmitting ? (
                  <Loader2 size={22} className="animate-spin" />
                ) : (
                  `${t("Buyurtma berish", "Оформить заказ")} — ${formatPrice(total)}`
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>

      <BranchSelectModal
        open={branchModalOpen}
        onOpenChange={setBranchModalOpen}
      />
    </PublicShell>
  );
}
