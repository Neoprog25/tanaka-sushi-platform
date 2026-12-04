"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2, X, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Category {
  id: string; nameUz: string; nameRu: string;
  iconUrl: string | null; sortOrder: number; isVisible: boolean;
  _count: { products: number };
}

const schema = z.object({
  nameUz:    z.string().min(1, "Majburiy"),
  nameRu:    z.string().min(1, "Majburiy"),
  iconUrl:   z.string().optional(),
  sortOrder: z.number().int(),
  isVisible: z.boolean(),
});
type FormData = z.infer<typeof schema>;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null | "new">(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d: Category[]) => setCategories(d))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() {
    reset({ nameUz: "", nameRu: "", iconUrl: "", sortOrder: 0, isVisible: true });
    setEditing("new");
  }

  function openEdit(c: Category) {
    reset({
      nameUz: c.nameUz, nameRu: c.nameRu,
      iconUrl: c.iconUrl ?? "",
      sortOrder: c.sortOrder, isVisible: c.isVisible,
    });
    setEditing(c);
  }

  async function onSubmit(data: FormData) {
    const payload = { ...data, iconUrl: data.iconUrl || null };
    if (editing === "new") {
      const res = await fetch("/api/admin/categories", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created: Category = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setCategories((p) => [...p, created].sort((a, b) => a.sortOrder - b.sortOrder));
      toast.success("Kategoriya qo'shildi");
    } else if (editing) {
      const res = await fetch(`/api/admin/categories/${editing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated: Category = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setCategories((p) => p.map((x) => (x.id === editing.id ? updated : x)));
      toast.success("Yangilandi");
    }
    setEditing(null);
  }

  async function toggleVisible(cat: Category) {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !cat.isVisible }),
    });
    const updated: Category = await res.json();
    if (res.ok) setCategories((p) => p.map((x) => (x.id === cat.id ? updated : x)));
  }

  async function deleteCategory(id: string) {
    if (!confirm("Kategoriyani o'chirishni tasdiqlaysizmi?")) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((p) => p.filter((x) => x.id !== id));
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
        <h1 className="text-[var(--text-primary)] font-black text-2xl">Kategoriyalar</h1>
        <Button onClick={openCreate} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : (
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-left text-[var(--text-secondary)] text-xs border-b border-[var(--border)]">
                <th className="px-5 py-3 font-medium">Kategoriya</th>
                <th className="px-5 py-3 font-medium">Tartib</th>
                <th className="px-5 py-3 font-medium">Mahsulotlar</th>
                <th className="px-5 py-3 font-medium">Ko&apos;rinish</th>
                <th className="px-5 py-3 font-medium">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {cat.iconUrl ? (
                        <span className="text-xl">{cat.iconUrl}</span>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-[var(--panel-hover)] flex items-center justify-center text-[var(--text-secondary)] text-xs">?</div>
                      )}
                      <div>
                        <p className="text-[var(--text-primary)] text-sm font-medium">{cat.nameUz}</p>
                        <p className="text-[var(--text-secondary)] text-xs">{cat.nameRu}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[var(--text-secondary)] text-sm">{cat.sortOrder}</td>
                  <td className="px-5 py-3 text-[var(--text-secondary)] text-sm">{cat._count.products}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleVisible(cat)} className={`transition-colors ${cat.isVisible ? "text-green-400" : "text-[var(--text-secondary)]"}`}>
                      {cat.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <button onClick={() => openEdit(cat)} className="text-[var(--text-secondary)] hover:text-[#FFD700] transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        disabled={deleting === cat.id}
                        className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                      >
                        {deleting === cat.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
                {editing === "new" ? "Yangi kategoriya" : "Kategoriyani tahrirlash"}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Emoji / Icon URL</Label>
                  <Input {...register("iconUrl")} placeholder="🍣 yoki URL" className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Tartib raqami</Label>
                  <Input type="number" {...register("sortOrder", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" {...register("isVisible")} className="w-4 h-4 accent-[#FFD700]" />
                <span className="text-[var(--text-secondary)] text-sm">Ko&apos;rinadigan</span>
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
