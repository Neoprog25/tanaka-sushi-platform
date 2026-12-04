"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2, X, ToggleLeft, ToggleRight, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PromotionType, PromotionTheme } from "@prisma/client";

interface Promotion {
  id: string;
  titleUz: string; titleRu: string;
  descriptionUz: string | null; descriptionRu: string | null;
  type: PromotionType;
  value: string | null;
  icon: string | null;
  colorTheme: PromotionTheme;
  isActive: boolean;
  sortOrder: number;
  startsAt: string | null; endsAt: string | null;
  createdAt: string;
}

const THEME_COLORS: Record<PromotionTheme, string> = {
  YELLOW: "bg-yellow-400/15 border-yellow-400/30 text-yellow-300",
  TEAL:   "bg-teal-400/15 border-teal-400/30 text-teal-300",
  PURPLE: "bg-purple-400/15 border-purple-400/30 text-purple-300",
  RED:    "bg-red-400/15 border-red-400/30 text-red-300",
  GREEN:  "bg-green-400/15 border-green-400/30 text-green-300",
};

const TYPE_LABELS: Record<PromotionType, string> = {
  PERCENT:   "Foiz chegirma",
  FREE_ITEM: "Bepul mahsulot",
  INFO:      "Ma'lumot",
};

const schema = z.object({
  titleUz:      z.string().min(1, "Majburiy"),
  titleRu:      z.string().min(1, "Majburiy"),
  descriptionUz:z.string().optional(),
  descriptionRu:z.string().optional(),
  type:         z.enum(["PERCENT", "FREE_ITEM", "INFO"]),
  value:        z.string().optional(),
  icon:         z.string().optional(),
  colorTheme:   z.enum(["YELLOW", "TEAL", "PURPLE", "RED", "GREEN"]),
  isActive:     z.boolean(),
  sortOrder:    z.number().int(),
  startsAt:     z.string().optional(),
  endsAt:       z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Promotion | null | "new">(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    fetch("/api/admin/promotions")
      .then((r) => r.json())
      .then((d: Promotion[]) => setPromotions(d))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() {
    reset({ titleUz: "", titleRu: "", type: "PERCENT", value: "", icon: "🎉", colorTheme: "YELLOW", isActive: true, sortOrder: 0, startsAt: "", endsAt: "" });
    setEditing("new");
  }

  function openEdit(p: Promotion) {
    reset({
      titleUz: p.titleUz, titleRu: p.titleRu,
      descriptionUz: p.descriptionUz ?? "", descriptionRu: p.descriptionRu ?? "",
      type: p.type, value: p.value ?? "", icon: p.icon ?? "",
      colorTheme: p.colorTheme, isActive: p.isActive, sortOrder: p.sortOrder,
      startsAt: p.startsAt ? p.startsAt.slice(0, 10) : "",
      endsAt: p.endsAt ? p.endsAt.slice(0, 10) : "",
    });
    setEditing(p);
  }

  async function onSubmit(data: FormData) {
    const payload = {
      ...data,
      descriptionUz: data.descriptionUz || null, descriptionRu: data.descriptionRu || null,
      value: data.value || null, icon: data.icon || null,
      startsAt: data.startsAt || null, endsAt: data.endsAt || null,
    };

    if (editing === "new") {
      const res = await fetch("/api/admin/promotions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created: Promotion & { error?: string } = await res.json();
      if (!res.ok) { toast.error(created.error ?? "Xato"); return; }
      setPromotions((p) => [...p, created].sort((a, b) => a.sortOrder - b.sortOrder));
      toast.success("Aksiya qo'shildi");
    } else if (editing) {
      const res = await fetch(`/api/admin/promotions/${editing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated: Promotion = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setPromotions((p) => p.map((x) => (x.id === editing.id ? updated : x)));
      toast.success("Yangilandi");
    }
    setEditing(null);
  }

  async function toggleActive(promo: Promotion) {
    const res = await fetch(`/api/admin/promotions/${promo.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !promo.isActive }),
    });
    const updated: Promotion = await res.json();
    if (res.ok) setPromotions((p) => p.map((x) => (x.id === promo.id ? updated : x)));
  }

  async function deletePromotion(id: string) {
    if (!confirm("Aksiyani o'chirishni tasdiqlaysizmi?")) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/promotions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPromotions((p) => p.filter((x) => x.id !== id));
      toast.success("O'chirildi");
    } else {
      toast.error("Xato");
    }
    setDeleting(null);
  }

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <Megaphone size={22} className="text-[#FFD700]" />
          <h1 className="text-[var(--text-primary)] font-black text-2xl">Aksiyalar</h1>
        </div>
        <Button onClick={openCreate} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : promotions.length === 0 ? (
        <p className="text-center text-[var(--text-secondary)] py-20 text-sm">Aksiyalar yo&apos;q</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {promotions.map((promo) => {
            const now = new Date();
            const expired = promo.endsAt ? new Date(promo.endsAt) < now : false;
            return (
              <div key={promo.id} className={`bg-[var(--bg-card)] border rounded-2xl p-5 ${promo.isActive && !expired ? "border-[var(--border)]" : "border-[var(--border)] opacity-60"}`}>
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center text-xl shrink-0 ${THEME_COLORS[promo.colorTheme]}`}>
                    {promo.icon ?? "🎉"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[var(--text-primary)] font-bold text-sm">{promo.titleUz}</p>
                    <p className="text-[var(--text-secondary)] text-xs">{promo.titleRu}</p>
                    {promo.descriptionUz && <p className="text-[var(--text-secondary)] text-xs mt-1">{promo.descriptionUz}</p>}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap mb-3">
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border font-semibold ${THEME_COLORS[promo.colorTheme]}`}>
                    {TYPE_LABELS[promo.type]}
                    {promo.value ? `: ${promo.value}` : ""}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full border border-[var(--border)] text-[var(--text-secondary)]">
                    {promo.colorTheme}
                  </span>
                </div>

                {(promo.startsAt || promo.endsAt) && (
                  <p className={`text-[11px] mb-3 ${expired ? "text-red-400" : "text-[var(--text-secondary)]"}`}>
                    {promo.startsAt?.slice(0, 10) ?? "∞"} – {promo.endsAt?.slice(0, 10) ?? "∞"}
                    {expired ? " (muddati o'tgan)" : ""}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
                  <span className="text-[var(--text-secondary)] text-xs">Tartib: {promo.sortOrder}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleActive(promo)}>
                      {promo.isActive
                        ? <ToggleRight size={22} className="text-green-400" />
                        : <ToggleLeft size={22} className="text-[var(--text-secondary)]" />}
                    </button>
                    <button onClick={() => openEdit(promo)} className="text-[var(--text-secondary)] hover:text-[#FFD700] transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => deletePromotion(promo.id)}
                      disabled={deleting === promo.id}
                      className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                    >
                      {deleting === promo.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form overlay */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[var(--text-primary)] font-bold text-lg">
                {editing === "new" ? "Yangi aksiya" : "Aksiyani tahrirlash"}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Sarlavha (UZ)</Label>
                  <Input {...register("titleUz")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                  {errors.titleUz && <p className="text-red-400 text-xs mt-1">{errors.titleUz.message}</p>}
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Sarlavha (RU)</Label>
                  <Input {...register("titleRu")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                  {errors.titleRu && <p className="text-red-400 text-xs mt-1">{errors.titleRu.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tavsif (UZ)</Label>
                  <Input {...register("descriptionUz")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tavsif (RU)</Label>
                  <Input {...register("descriptionRu")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tur</Label>
                  <select {...register("type")} className="w-full h-10 rounded-lg bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3">
                    <option value="PERCENT" className="bg-[var(--bg-card)]">Foiz chegirma</option>
                    <option value="FREE_ITEM" className="bg-[var(--bg-card)]">Bepul mahsulot</option>
                    <option value="INFO" className="bg-[var(--bg-card)]">Ma&apos;lumot</option>
                  </select>
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Qiymat (masalan: 20%)</Label>
                  <Input {...register("value")} placeholder="20%" className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Rang</Label>
                  <select {...register("colorTheme")} className="w-full h-10 rounded-lg bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3">
                    {(["YELLOW","TEAL","PURPLE","RED","GREEN"] as PromotionTheme[]).map((t) => (
                      <option key={t} value={t} className="bg-[var(--bg-card)]">{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Emoji / Icon</Label>
                  <Input {...register("icon")} placeholder="🎉" className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)] text-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tartib raqami</Label>
                  <Input type="number" {...register("sortOrder", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Boshlanish</Label>
                  <Input type="date" {...register("startsAt")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tugash</Label>
                  <Input type="date" {...register("endsAt")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" {...register("isActive")} className="w-4 h-4 accent-[#FFD700]" />
                <span className="text-[var(--text-secondary)] text-sm">Faol</span>
              </label>
              <Button type="submit" disabled={isSubmitting} className="w-full h-11 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold">
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : "Saqlash"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
