"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2, X, ToggleLeft, ToggleRight, MapPin, Crosshair } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Leaflet touches `window`, so load the picker on the client only.
const MapPicker = dynamic(() => import("@/components/admin/map-picker"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full rounded-xl border border-[var(--border)] bg-[var(--panel-hover)] flex items-center justify-center">
      <Loader2 size={20} className="text-[#FFD700] animate-spin" />
    </div>
  ),
});

interface Branch {
  id: string;
  nameUz: string; nameRu: string;
  address: string; phone: string;
  latitude: number; longitude: number;
  deliveryRadiusKm: number;
  openTime: string; closeTime: string;
  isActive: boolean;
  createdAt: string;
  _count: { workers: number; orders: number };
}

const schema = z.object({
  nameUz:           z.string().min(1, "Majburiy"),
  nameRu:           z.string().min(1, "Majburiy"),
  address:          z.string().min(1, "Majburiy"),
  phone:            z.string().min(1, "Majburiy"),
  latitude:         z.number(),
  longitude:        z.number(),
  deliveryRadiusKm: z.number().positive(),
  openTime:         z.string().min(1),
  closeTime:        z.string().min(1),
  isActive:         z.boolean(),
});
type FormData = z.infer<typeof schema>;

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Branch | null | "new">(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const latitude = watch("latitude");
  const longitude = watch("longitude");

  function setCoords(lat: number, lng: number) {
    setValue("latitude", lat, { shouldValidate: true });
    setValue("longitude", lng, { shouldValidate: true });
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      toast.error("Brauzer joylashuvni qo'llab-quvvatlamaydi");
      return;
    }
    setGeoLoading(true);
    setShowMap(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords(pos.coords.latitude, pos.coords.longitude);
        setGeoLoading(false);
        toast.success("Joylashuv aniqlandi");
      },
      () => {
        setGeoLoading(false);
        toast.error("Joylashuvni aniqlab bo'lmadi");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  useEffect(() => {
    fetch("/api/admin/branches")
      .then((r) => r.json())
      .then((d: Branch[]) => setBranches(d))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() {
    reset({
      nameUz: "", nameRu: "", address: "", phone: "",
      latitude: 41.2995, longitude: 69.2401,
      deliveryRadiusKm: 5, openTime: "11:00", closeTime: "03:00", isActive: true,
    });
    setShowMap(false);
    setEditing("new");
  }

  function openEdit(b: Branch) {
    reset({
      nameUz: b.nameUz, nameRu: b.nameRu,
      address: b.address, phone: b.phone,
      latitude: b.latitude, longitude: b.longitude,
      deliveryRadiusKm: b.deliveryRadiusKm,
      openTime: b.openTime, closeTime: b.closeTime,
      isActive: b.isActive,
    });
    setShowMap(false);
    setEditing(b);
  }

  async function onSubmit(data: FormData) {
    if (editing === "new") {
      const res = await fetch("/api/admin/branches", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const created: Branch & { error?: string } = await res.json();
      if (!res.ok) { toast.error(created.error ?? "Xato"); return; }
      setBranches((p) => [...p, { ...created, _count: { workers: 0, orders: 0 } }].sort((a, b) => a.nameUz.localeCompare(b.nameUz)));
      toast.success("Filial qo'shildi");
    } else if (editing) {
      const res = await fetch(`/api/admin/branches/${editing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const updated: Branch = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setBranches((p) => p.map((x) => (x.id === editing.id ? { ...updated, _count: editing._count } : x)));
      toast.success("Yangilandi");
    }
    setEditing(null);
  }

  async function toggleActive(branch: Branch) {
    const res = await fetch(`/api/admin/branches/${branch.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !branch.isActive }),
    });
    const updated: Branch = await res.json();
    if (res.ok) setBranches((p) => p.map((x) => (x.id === branch.id ? { ...updated, _count: branch._count } : x)));
  }

  async function deleteBranch(b: Branch) {
    if (!confirm(`"${b.nameUz}" filialini o'chirishni tasdiqlaysizmi?`)) return;
    setDeleting(b.id);
    const res = await fetch(`/api/admin/branches/${b.id}`, { method: "DELETE" });
    if (res.ok) {
      setBranches((p) => p.filter((x) => x.id !== b.id));
      toast.success("O'chirildi");
    } else {
      const body = await res.json();
      toast.error(body.error ?? "Xato");
    }
    setDeleting(null);
  }

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <MapPin size={22} className="text-[#FFD700]" />
          <h1 className="text-[var(--text-primary)] font-black text-2xl">Filiallar</h1>
        </div>
        <Button onClick={openCreate} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : branches.length === 0 ? (
        <p className="text-center text-[var(--text-secondary)] py-20 text-sm">Filiallar yo&apos;q</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {branches.map((b) => (
            <div key={b.id} className={`bg-[var(--bg-card)] border rounded-2xl p-5 ${b.isActive ? "border-[var(--border)]" : "border-[var(--border)] opacity-60"}`}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--text-primary)] font-bold truncate">{b.nameUz}</p>
                  <p className="text-[var(--text-secondary)] text-xs truncate">{b.nameRu}</p>
                </div>
                <button onClick={() => toggleActive(b)} className="shrink-0 transition-colors mt-0.5">
                  {b.isActive
                    ? <ToggleRight size={22} className="text-green-400" />
                    : <ToggleLeft size={22} className="text-[var(--text-secondary)]" />}
                </button>
              </div>

              <p className="text-[var(--text-secondary)] text-xs mb-1">{b.address}</p>
              <p className="text-[var(--text-secondary)] text-xs mb-3">{b.phone}</p>

              <div className="flex gap-4 mb-3 text-xs">
                <span className="text-[var(--text-secondary)]">{b.openTime} – {b.closeTime}</span>
                <span className="text-[var(--text-secondary)]">{b.deliveryRadiusKm} km radius</span>
              </div>

              <div className="flex gap-4 mb-4 text-xs">
                <div className="bg-[var(--panel-hover)] rounded-lg px-3 py-1.5">
                  <span className="text-[var(--text-secondary)]">Xodimlar: </span>
                  <span className="text-[var(--text-primary)] font-semibold">{b._count.workers}</span>
                </div>
                <div className="bg-[var(--panel-hover)] rounded-lg px-3 py-1.5">
                  <span className="text-[var(--text-secondary)]">Buyurtmalar: </span>
                  <span className="text-[var(--text-primary)] font-semibold">{b._count.orders}</span>
                </div>
              </div>

              <div className="flex gap-2 justify-end border-t border-[var(--border)] pt-3">
                <button onClick={() => openEdit(b)} className="text-[var(--text-secondary)] hover:text-[#FFD700] transition-colors p-1">
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => deleteBranch(b)}
                  disabled={deleting === b.id}
                  className="text-[var(--text-secondary)] hover:text-red-400 transition-colors p-1"
                >
                  {deleting === b.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form overlay */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[var(--text-primary)] font-bold text-lg">
                {editing === "new" ? "Yangi filial" : "Filialni tahrirlash"}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Nomi (UZ)</Label>
                  <Input {...register("nameUz")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                  {errors.nameUz && <p className="text-red-400 text-xs mt-1">{errors.nameUz.message}</p>}
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Nomi (RU)</Label>
                  <Input {...register("nameRu")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                  {errors.nameRu && <p className="text-red-400 text-xs mt-1">{errors.nameRu.message}</p>}
                </div>
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Manzil</Label>
                <Input {...register("address")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address.message}</p>}
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Telefon</Label>
                <Input {...register("phone")} placeholder="+998..." className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
              </div>
              {/* Location picker — raw lat/lng kept in hidden fields */}
              <input type="hidden" {...register("latitude", { valueAsNumber: true })} />
              <input type="hidden" {...register("longitude", { valueAsNumber: true })} />
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Joylashuv</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMap((v) => !v)}
                    className="flex-1 flex items-center justify-center gap-2 h-10 rounded-lg bg-[var(--panel-hover)] hover:bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-secondary)] text-sm font-medium transition-colors"
                  >
                    <MapPin size={15} className="text-[#FFD700]" />
                    Xaritada belgilash
                  </button>
                  <button
                    type="button"
                    onClick={detectLocation}
                    disabled={geoLoading}
                    className="flex items-center justify-center gap-2 h-10 px-3 rounded-lg bg-[var(--panel-hover)] hover:bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-secondary)] text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {geoLoading ? <Loader2 size={15} className="animate-spin" /> : <Crosshair size={15} className="text-[#FFD700]" />}
                    Joylashuvni aniqlash
                  </button>
                </div>
                {showMap && (
                  <div className="mt-2 space-y-1.5">
                    <MapPicker lat={latitude} lng={longitude} onChange={setCoords} />
                    <p className="text-[var(--text-secondary)] text-[11px] text-center">
                      Xaritani bosing yoki belgini suring ·{" "}
                      {Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)}
                    </p>
                  </div>
                )}
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Yetkazish radiusi (km)</Label>
                <Input type="number" step="0.5" {...register("deliveryRadiusKm", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Ochilish vaqti</Label>
                  <Input type="time" {...register("openTime")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Yopilish vaqti</Label>
                  <Input type="time" {...register("closeTime")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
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
