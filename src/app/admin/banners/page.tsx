"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2, X, ToggleLeft, ToggleRight, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadButton } from "@/components/admin/image-upload-button";

interface Banner {
  id: string;
  imageUrl: string;
  titleUz: string | null; titleRu: string | null;
  subtitleUz: string | null; subtitleRu: string | null;
  ctaLink: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt: string | null; endsAt: string | null;
  createdAt: string;
}

const schema = z.object({
  imageUrl:   z.string().url("To'g'ri URL kiriting"),
  titleUz:    z.string().optional(),
  titleRu:    z.string().optional(),
  subtitleUz: z.string().optional(),
  subtitleRu: z.string().optional(),
  ctaLink:    z.string().optional(),
  sortOrder:  z.number().int(),
  isActive:   z.boolean(),
  startsAt:   z.string().optional(),
  endsAt:     z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Banner | null | "new">(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    fetch("/api/admin/banners")
      .then((r) => r.json())
      .then((d: Banner[]) => setBanners(d))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() {
    reset({ imageUrl: "", titleUz: "", titleRu: "", subtitleUz: "", subtitleRu: "", ctaLink: "", sortOrder: 0, isActive: true, startsAt: "", endsAt: "" });
    setEditing("new");
  }

  function openEdit(b: Banner) {
    reset({
      imageUrl: b.imageUrl,
      titleUz: b.titleUz ?? "", titleRu: b.titleRu ?? "",
      subtitleUz: b.subtitleUz ?? "", subtitleRu: b.subtitleRu ?? "",
      ctaLink: b.ctaLink ?? "",
      sortOrder: b.sortOrder, isActive: b.isActive,
      startsAt: b.startsAt ? b.startsAt.slice(0, 10) : "",
      endsAt: b.endsAt ? b.endsAt.slice(0, 10) : "",
    });
    setEditing(b);
  }

  async function onSubmit(data: FormData) {
    const payload = {
      ...data,
      titleUz: data.titleUz || null, titleRu: data.titleRu || null,
      subtitleUz: data.subtitleUz || null, subtitleRu: data.subtitleRu || null,
      ctaLink: data.ctaLink || null,
      startsAt: data.startsAt || null, endsAt: data.endsAt || null,
    };

    if (editing === "new") {
      const res = await fetch("/api/admin/banners", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created: Banner & { error?: string } = await res.json();
      if (!res.ok) { toast.error(created.error ?? "Xato"); return; }
      setBanners((p) => [...p, created].sort((a, b) => a.sortOrder - b.sortOrder));
      toast.success("Banner qo'shildi");
    } else if (editing) {
      const res = await fetch(`/api/admin/banners/${editing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated: Banner = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setBanners((p) => p.map((x) => (x.id === editing.id ? updated : x)));
      toast.success("Yangilandi");
    }
    setEditing(null);
  }

  async function toggleActive(banner: Banner) {
    const res = await fetch(`/api/admin/banners/${banner.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !banner.isActive }),
    });
    const updated: Banner = await res.json();
    if (res.ok) setBanners((p) => p.map((x) => (x.id === banner.id ? updated : x)));
  }

  async function deleteBanner(id: string) {
    if (!confirm("Bannerni o'chirishni tasdiqlaysizmi?")) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBanners((p) => p.filter((x) => x.id !== id));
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
          <ImageIcon size={22} className="text-[#FFD700]" />
          <h1 className="text-[var(--text-primary)] font-black text-2xl">Bannerlar</h1>
        </div>
        <Button onClick={openCreate} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : banners.length === 0 ? (
        <p className="text-center text-[var(--text-secondary)] py-20 text-sm">Bannerlar yo&apos;q</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {banners.map((banner) => {
            const now = new Date();
            const expired = banner.endsAt ? new Date(banner.endsAt) < now : false;
            const scheduled = banner.startsAt ? new Date(banner.startsAt) > now : false;
            return (
              <div key={banner.id} className={`bg-[var(--bg-card)] border rounded-2xl overflow-hidden ${banner.isActive && !expired ? "border-[var(--border)]" : "border-[var(--border)] opacity-60"}`}>
                {/* Preview image */}
                <div className="relative h-36 bg-[var(--panel-hover)]">
                  <Image
                    src={banner.imageUrl}
                    alt={banner.titleUz ?? "Banner"}
                    fill
                    className="object-cover"
                    onError={() => {}}
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {(banner.titleUz || banner.subtitleUz) && (
                    <div className="absolute bottom-3 left-3 right-3">
                      {banner.titleUz && <p className="text-[var(--text-primary)] font-bold text-sm leading-tight">{banner.titleUz}</p>}
                      {banner.subtitleUz && <p className="text-[var(--text-secondary)] text-xs mt-0.5">{banner.subtitleUz}</p>}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-1">
                    {expired && <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-500/80 text-white font-semibold">Muddati o&apos;tgan</span>}
                    {scheduled && <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/80 text-white font-semibold">Rejalashtirilgan</span>}
                  </div>
                </div>

                {/* Footer */}
                <div className="p-4 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex gap-3 text-xs text-[var(--text-secondary)]">
                      <span>Tartib: {banner.sortOrder}</span>
                      {banner.ctaLink && <span className="truncate">→ {banner.ctaLink}</span>}
                    </div>
                    {banner.startsAt && <p className="text-[var(--text-secondary)] text-[11px] mt-0.5">{banner.startsAt.slice(0, 10)} – {banner.endsAt?.slice(0, 10) ?? "∞"}</p>}
                  </div>
                  <button onClick={() => toggleActive(banner)} className="shrink-0">
                    {banner.isActive
                      ? <ToggleRight size={22} className="text-green-400" />
                      : <ToggleLeft size={22} className="text-[var(--text-secondary)]" />}
                  </button>
                  <button onClick={() => openEdit(banner)} className="text-[var(--text-secondary)] hover:text-[#FFD700] transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => deleteBanner(banner.id)}
                    disabled={deleting === banner.id}
                    className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                  >
                    {deleting === banner.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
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
                {editing === "new" ? "Yangi banner" : "Bannerni tahrirlash"}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-[var(--text-secondary)] text-xs">Rasm URL *</Label>
                  <ImageUploadButton onUrl={(url) => setValue("imageUrl", url)} />
                </div>
                <Input {...register("imageUrl")} placeholder="https://..." className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                {errors.imageUrl && <p className="text-red-400 text-xs mt-1">{errors.imageUrl.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Sarlavha (UZ)</Label>
                  <Input {...register("titleUz")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Sarlavha (RU)</Label>
                  <Input {...register("titleRu")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tavsif (UZ)</Label>
                  <Input {...register("subtitleUz")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tavsif (RU)</Label>
                  <Input {...register("subtitleRu")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">CTA havola</Label>
                <Input {...register("ctaLink")} placeholder="/menu" className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tartib raqami</Label>
                <Input type="number" {...register("sortOrder", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Boshlanish sanasi</Label>
                  <Input type="date" {...register("startsAt")} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tugash sanasi</Label>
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
