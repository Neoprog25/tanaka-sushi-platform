"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2, X, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils";

interface PromoCode {
  id: string; code: string;
  discountType: "PERCENT" | "AMOUNT";
  discountValue: number;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

const schema = z.object({
  code:            z.string().min(1, "Majburiy"),
  discountType:    z.enum(["PERCENT", "AMOUNT"]),
  discountValue:   z.number().positive("Musbat son kerak"),
  minOrderAmount:  z.number().int().min(0).optional().nullable(),
  maxUses:         z.number().int().min(1).optional().nullable(),
  expiresAt:       z.string().optional(),
  isActive:        z.boolean(),
});
type FormData = z.infer<typeof schema>;

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PromoCode | null | "new">(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  const discountType = watch("discountType");

  useEffect(() => {
    fetch("/api/admin/promos")
      .then((r) => r.json())
      .then((d: PromoCode[]) => setPromos(d))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() {
    reset({ code: "", discountType: "PERCENT", discountValue: 10, isActive: true });
    setEditing("new");
  }

  function openEdit(p: PromoCode) {
    reset({
      code: p.code, discountType: p.discountType, discountValue: p.discountValue,
      minOrderAmount: p.minOrderAmount ?? undefined,
      maxUses: p.maxUses ?? undefined,
      expiresAt: p.expiresAt ? p.expiresAt.slice(0, 10) : "",
      isActive: p.isActive,
    });
    setEditing(p);
  }

  async function onSubmit(data: FormData) {
    const payload = {
      ...data,
      code: data.code.toUpperCase(),
      minOrderAmount: data.minOrderAmount || null,
      maxUses: data.maxUses || null,
      expiresAt: data.expiresAt || null,
    };

    if (editing === "new") {
      const res = await fetch("/api/admin/promos", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created: PromoCode & { error?: string } = await res.json();
      if (!res.ok) { toast.error(created.error ?? "Xato"); return; }
      setPromos((p) => [created, ...p]);
      toast.success("Promokod qo'shildi");
    } else if (editing) {
      const res = await fetch(`/api/admin/promos/${editing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated: PromoCode = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setPromos((p) => p.map((x) => (x.id === editing.id ? updated : x)));
      toast.success("Yangilandi");
    }
    setEditing(null);
  }

  async function toggleActive(promo: PromoCode) {
    const res = await fetch(`/api/admin/promos/${promo.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !promo.isActive }),
    });
    const updated: PromoCode = await res.json();
    if (res.ok) setPromos((p) => p.map((x) => (x.id === promo.id ? updated : x)));
  }

  async function deletePromo(id: string) {
    if (!confirm("Promokodni o'chirishni tasdiqlaysizmi?")) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/promos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPromos((p) => p.filter((x) => x.id !== id));
      toast.success("O'chirildi");
    } else {
      toast.error("Xato");
    }
    setDeleting(null);
  }

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[var(--text-primary)] font-black text-2xl">Promokodlar</h1>
        <Button onClick={openCreate} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : promos.length === 0 ? (
        <p className="text-center text-[var(--text-secondary)] py-20 text-sm">Promokodlar yo&apos;q</p>
      ) : (
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <table className="w-full min-w-[580px]">
            <thead>
              <tr className="text-left text-[var(--text-secondary)] text-xs border-b border-[var(--border)]">
                <th className="px-5 py-3 font-medium">Kod</th>
                <th className="px-5 py-3 font-medium">Chegirma</th>
                <th className="px-5 py-3 font-medium">Min. summa</th>
                <th className="px-5 py-3 font-medium">Foydalanish</th>
                <th className="px-5 py-3 font-medium">Muddat</th>
                <th className="px-5 py-3 font-medium">Holat</th>
                <th className="px-5 py-3 font-medium">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {promos.map((promo) => {
                const expired = promo.expiresAt ? new Date(promo.expiresAt) < new Date() : false;
                return (
                  <tr key={promo.id}>
                    <td className="px-5 py-3">
                      <span className="text-[#FFD700] font-bold text-sm tracking-wider">{promo.code}</span>
                    </td>
                    <td className="px-5 py-3 text-[var(--text-primary)] text-sm">
                      {promo.discountType === "PERCENT"
                        ? `${promo.discountValue}%`
                        : formatPrice(promo.discountValue)}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)] text-xs">
                      {promo.minOrderAmount ? formatPrice(promo.minOrderAmount) : "—"}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)] text-xs">
                      {promo.usedCount}
                      {promo.maxUses ? ` / ${promo.maxUses}` : " / ∞"}
                    </td>
                    <td className="px-5 py-3 text-xs">
                      {promo.expiresAt ? (
                        <span className={expired ? "text-red-400" : "text-[var(--text-secondary)]"}>
                          {new Date(promo.expiresAt).toLocaleDateString("uz-UZ")}
                          {expired && " (o'tgan)"}
                        </span>
                      ) : (
                        <span className="text-[var(--text-secondary)]">Cheksiz</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => toggleActive(promo)} className="transition-colors">
                        {promo.isActive
                          ? <ToggleRight size={22} className="text-green-400" />
                          : <ToggleLeft size={22} className="text-[var(--text-secondary)]" />
                        }
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <button onClick={() => openEdit(promo)} className="text-[var(--text-secondary)] hover:text-[#FFD700] transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deletePromo(promo.id)}
                          disabled={deleting === promo.id}
                          className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                        >
                          {deleting === promo.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Form overlay */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[var(--text-primary)] font-bold text-lg">
                {editing === "new" ? "Yangi promokod" : "Promokodni tahrirlash"}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Kod</Label>
                <Input
                  {...register("code")}
                  className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 uppercase tracking-widest font-bold"
                  onChange={(e) => {
                    const el = e.target as HTMLInputElement;
                    el.value = el.value.toUpperCase();
                  }}
                />
                {errors.code && <p className="text-red-400 text-xs mt-1">{errors.code.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Chegirma turi</Label>
                  <select
                    {...register("discountType")}
                    className="w-full h-10 rounded-lg bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3"
                  >
                    <option value="PERCENT" className="bg-[var(--bg-card)]">Foiz (%)</option>
                    <option value="AMOUNT" className="bg-[var(--bg-card)]">Miqdor (so&apos;m)</option>
                  </select>
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">
                    {discountType === "PERCENT" ? "Foiz miqdori" : "Chegirma summasi"}
                  </Label>
                  <Input type="number" {...register("discountValue", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                  {errors.discountValue && <p className="text-red-400 text-xs mt-1">{errors.discountValue.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Min. buyurtma (so&apos;m)</Label>
                  <Input type="number" {...register("minOrderAmount", { valueAsNumber: true })} placeholder="0" className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Max foydalanish</Label>
                  <Input type="number" {...register("maxUses", { valueAsNumber: true })} placeholder="∞" className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                </div>
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Muddati (ixtiyoriy)</Label>
                <Input type="date" {...register("expiresAt")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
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
