"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils";
import { ImageUploadButton } from "@/components/admin/image-upload-button";

interface Category { id: string; nameUz: string; }
interface Product {
  id: string; nameUz: string; nameRu: string;
  descriptionUz: string | null; descriptionRu: string | null;
  price: number; quantityPerSet: number; imageUrl: string | null;
  categoryId: string; category: { nameUz: string } | null;
}

const schema = z.object({
  nameUz:        z.string().min(1, "Majburiy"),
  nameRu:        z.string().min(1, "Majburiy"),
  descriptionUz: z.string().optional(),
  descriptionRu: z.string().optional(),
  price:         z.number().int().min(1, "Narx kerak"),
  quantityPerSet:z.number().int().min(1),
  imageUrl:      z.string().url("URL noto'g'ri").optional().or(z.literal("")),
  categoryId:    z.string().min(1, "Kategoriya tanlang"),
});
type FormData = z.infer<typeof schema>;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null | "new">(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/products").then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ]).then(([prods, cats]: [Product[], Category[]]) => {
      setProducts(prods);
      setCategories(cats);
    }).finally(() => setLoading(false));
  }, []);

  function openCreate() {
    reset({ nameUz: "", nameRu: "", price: 0, quantityPerSet: 8, categoryId: "", imageUrl: "" });
    setEditing("new");
  }

  function openEdit(p: Product) {
    reset({
      nameUz: p.nameUz, nameRu: p.nameRu,
      descriptionUz: p.descriptionUz ?? "",
      descriptionRu: p.descriptionRu ?? "",
      price: p.price, quantityPerSet: p.quantityPerSet,
      imageUrl: p.imageUrl ?? "", categoryId: p.categoryId,
    });
    setEditing(p);
  }

  async function onSubmit(data: FormData) {
    const payload = { ...data, imageUrl: data.imageUrl || null };
    if (editing === "new") {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created: Product = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setProducts((p) => [created, ...p]);
      toast.success("Mahsulot qo'shildi");
    } else if (editing) {
      const res = await fetch(`/api/admin/products/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated: Product = await res.json();
      if (!res.ok) { toast.error("Xato"); return; }
      setProducts((p) => p.map((x) => (x.id === editing.id ? updated : x)));
      toast.success("Yangilandi");
    }
    setEditing(null);
  }

  async function deleteProduct(id: string) {
    if (!confirm("Mahsulotni o'chirishni tasdiqlaysizmi?")) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((p) => p.filter((x) => x.id !== id));
      toast.success("O'chirildi");
    } else {
      toast.error("Xato");
    }
    setDeleting(null);
  }

  const filtered = products.filter((p) =>
    p.nameUz.toLowerCase().includes(search.toLowerCase()) ||
    p.nameRu.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[var(--text-primary)] font-black text-2xl">Mahsulotlar</h1>
        <Button onClick={openCreate} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Qo&apos;shish
        </Button>
      </div>

      <Input
        placeholder="Qidirish..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] mb-5 h-10"
      />

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="text-left text-[var(--text-secondary)] text-xs border-b border-[var(--border)]">
                <th className="pb-3 pr-4 font-medium">Mahsulot</th>
                <th className="pb-3 pr-4 font-medium">Kategoriya</th>
                <th className="pb-3 pr-4 font-medium">Narx</th>
                <th className="pb-3 pr-4 font-medium">Dona</th>
                <th className="pb-3 font-medium">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[var(--panel-hover)] overflow-hidden shrink-0">
                        {p.imageUrl ? (
                          <Image src={p.imageUrl} alt={p.nameUz} width={40} height={40} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg">🍱</div>
                        )}
                      </div>
                      <div>
                        <p className="text-[var(--text-primary)] text-sm font-medium">{p.nameUz}</p>
                        <p className="text-[var(--text-secondary)] text-xs">{p.nameRu}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)] text-xs">{p.category?.nameUz}</td>
                  <td className="py-3 pr-4 text-[#FFD700] text-xs font-bold">{formatPrice(p.price)}</td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)] text-xs">{p.quantityPerSet} ta</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="text-[var(--text-secondary)] hover:text-[#FFD700] transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        disabled={deleting === p.id}
                        className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                      >
                        {deleting === p.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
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
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[var(--text-primary)] font-bold text-lg">
                {editing === "new" ? "Yangi mahsulot" : "Mahsulotni tahrirlash"}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                <X size={20} />
              </button>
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
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Narx (so&apos;m)</Label>
                  <Input type="number" {...register("price", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                  {errors.price && <p className="text-red-400 text-xs mt-1">{errors.price.message}</p>}
                </div>
                <div>
                  <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Donalar soni</Label>
                  <Input type="number" {...register("quantityPerSet", { valueAsNumber: true })} className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10" />
                </div>
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Kategoriya</Label>
                <select
                  {...register("categoryId")}
                  className="w-full h-10 rounded-lg bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3"
                >
                  <option value="">Tanlang...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[var(--bg-card)]">{c.nameUz}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-red-400 text-xs mt-1">{errors.categoryId.message}</p>}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-[var(--text-secondary)] text-xs">Rasm URL (ixtiyoriy)</Label>
                  <ImageUploadButton onUrl={(url) => setValue("imageUrl", url)} />
                </div>
                <Input {...register("imageUrl")} placeholder="https://..." className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]" />
                {errors.imageUrl && <p className="text-red-400 text-xs mt-1">{errors.imageUrl.message}</p>}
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
