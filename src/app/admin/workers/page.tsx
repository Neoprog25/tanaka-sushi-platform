"use client";

import { useEffect, useState } from "react";
import { Loader2, Users, Check, Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { Permission } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Worker {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  branchId: string | null;
  createdAt: string;
  branch: { nameUz: string } | null;
  permissions: { permission: Permission }[];
}

interface Branch {
  id: string;
  nameUz: string;
}

// VIEW_ORDERS and UPDATE_ORDER_STATUS are automatic for every worker, so they
// are not shown here — only the optional permissions are configurable.
const ALL_PERMISSIONS: { key: Permission; label: string; desc: string }[] = [
  { key: "CREATE_PRODUCT",      label: "Mahsulot qo'shish",      desc: "Yangi mahsulot yarataoladi" },
  { key: "EDIT_PRODUCT",        label: "Mahsulotni tahrirlash",  desc: "Mavjud mahsulotni tahrirlayoladi" },
  { key: "UPDATE_PRICE",        label: "Narxni o'zgartirish",    desc: "Mahsulot narxini o'zgartira oladi" },
  { key: "UPLOAD_IMAGE",        label: "Rasm yuklash",           desc: "Rasm va media fayllar yuklay oladi" },
  { key: "DELETE_PRODUCT",      label: "Mahsulotni o'chirish",   desc: "Mahsulotlarni o'chira oladi" },
  { key: "MANAGE_PROMOS",       label: "Promokodlar",            desc: "Promokodlarni boshqara oladi" },
  { key: "MANAGE_BANNERS",      label: "Bannerlar",              desc: "Bannerlarni boshqara oladi" },
];

export default function AdminWorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [localPerms, setLocalPerms] = useState<Record<string, Set<Permission>>>({});

  // New-worker form
  const [branches, setBranches] = useState<Branch[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "+998", password: "", branchId: "" });

  useEffect(() => {
    fetch("/api/admin/workers")
      .then((r) => r.json())
      .then((d: Worker[]) => {
        setWorkers(d);
        const perms: Record<string, Set<Permission>> = {};
        d.forEach((w) => {
          perms[w.id] = new Set(w.permissions.map((p) => p.permission));
        });
        setLocalPerms(perms);
      })
      .finally(() => setLoading(false));

    fetch("/api/admin/branches")
      .then((r) => r.json())
      .then((d: Branch[]) => setBranches(d))
      .catch(() => {});
  }, []);

  function openForm() {
    setForm({ name: "", phone: "+998", password: "", branchId: "" });
    setShowForm(true);
  }

  async function createWorker(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          password: form.password,
          branchId: form.branchId || null,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "Xato yuz berdi");
        return;
      }
      const worker = body as Worker;
      setWorkers((prev) => [worker, ...prev]);
      setLocalPerms((prev) => ({
        ...prev,
        [worker.id]: new Set(worker.permissions.map((p) => p.permission)),
      }));
      toast.success("Xodim qo'shildi");
      setShowForm(false);
    } finally {
      setCreating(false);
    }
  }

  function togglePerm(workerId: string, perm: Permission) {
    setLocalPerms((prev) => {
      const set = new Set(prev[workerId] ?? []);
      if (set.has(perm)) set.delete(perm);
      else set.add(perm);
      return { ...prev, [workerId]: set };
    });
  }

  async function savePerms(workerId: string) {
    setSaving(workerId);
    try {
      const permissions = Array.from(localPerms[workerId] ?? []);
      const res = await fetch(`/api/admin/workers/${workerId}/permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions }),
      });
      if (!res.ok) { toast.error("Xato"); return; }
      const updated: Worker = await res.json();
      setWorkers((prev) => prev.map((w) => (w.id === workerId ? updated : w)));
      toast.success("Ruxsatlar saqlandi");
      setExpanded(null);
    } finally {
      setSaving(null);
    }
  }

  function hasChanged(workerId: string) {
    const w = workers.find((x) => x.id === workerId);
    if (!w) return false;
    const original = w.permissions.map((p) => p.permission);
    const current = localPerms[workerId] ?? new Set<Permission>();
    if (original.length !== current.size) return true;
    return original.some((p) => !current.has(p));
  }

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <Users size={22} className="text-[#FFD700]" />
          <h1 className="text-[var(--text-primary)] font-black text-2xl">Xodimlar</h1>
        </div>
        <Button onClick={openForm} className="bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold gap-2 h-9">
          <Plus size={16} /> Yangi xodim qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : workers.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-[var(--text-secondary)] text-sm">Xodimlar yo&apos;q</p>
          <p className="text-[var(--text-secondary)] text-xs mt-1">&quot;Yangi xodim qo&apos;shish&quot; tugmasi orqali qo&apos;shing</p>
        </div>
      ) : (
        <div className="space-y-3">
          {workers.map((worker) => {
            const isOpen = expanded === worker.id;
            const current = localPerms[worker.id] ?? new Set<Permission>();
            const permCount = current.size;
            const changed = hasChanged(worker.id);

            return (
              <div key={worker.id} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
                {/* Header row */}
                <button
                  onClick={() => setExpanded(isOpen ? null : worker.id)}
                  className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-white/3 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-[#FFD700]/10 flex items-center justify-center shrink-0">
                    <span className="text-[#FFD700] font-bold text-sm">
                      {(worker.name ?? worker.phone ?? "W")[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[var(--text-primary)] font-medium text-sm">{worker.name ?? "—"}</p>
                    <p className="text-[var(--text-secondary)] text-xs">{worker.phone ?? worker.email ?? "—"} · {worker.branch?.nameUz ?? "Filial yo'q"}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${
                      worker.isActive
                        ? "text-green-400 bg-green-400/10 border-green-400/20"
                        : "text-red-400 bg-red-400/10 border-red-400/20"
                    }`}>
                      {worker.isActive ? "Faol" : "Bloklangan"}
                    </span>
                    <span className="text-[var(--text-secondary)] text-xs">{permCount}/{ALL_PERMISSIONS.length} ruxsat</span>
                    <span className={`text-[var(--text-secondary)] text-xs transition-transform ${isOpen ? "rotate-180" : ""}`}>▾</span>
                  </div>
                </button>

                {/* Permissions panel */}
                {isOpen && (
                  <div className="border-t border-[var(--border)] px-5 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                      {ALL_PERMISSIONS.map(({ key, label, desc }) => {
                        const active = current.has(key);
                        return (
                          <button
                            key={key}
                            onClick={() => togglePerm(worker.id, key)}
                            className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-colors ${
                              active
                                ? "border-[#FFD700]/30 bg-[#FFD700]/8"
                                : "border-[var(--border)] hover:border-[var(--border)]"
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              active ? "border-[#FFD700] bg-[#FFD700]" : "border-[var(--border)]"
                            }`}>
                              {active && <Check size={11} className="text-black" strokeWidth={3} />}
                            </div>
                            <div>
                              <p className={`text-xs font-semibold ${active ? "text-[#FFD700]" : "text-[var(--text-secondary)]"}`}>{label}</p>
                              <p className="text-[var(--text-secondary)] text-[11px] leading-tight">{desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={() => {
                          const w = workers.find((x) => x.id === worker.id);
                          if (w) setLocalPerms((prev) => ({ ...prev, [worker.id]: new Set(w.permissions.map((p) => p.permission)) }));
                          setExpanded(null);
                        }}
                        className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm px-4 py-2 rounded-xl border border-[var(--border)] hover:border-[var(--border)] transition-colors"
                      >
                        Bekor qilish
                      </button>
                      <button
                        onClick={() => savePerms(worker.id)}
                        disabled={saving === worker.id || !changed}
                        className={`text-sm px-5 py-2 rounded-xl font-bold transition-colors flex items-center gap-2 ${
                          changed
                            ? "bg-[#FFD700] hover:bg-[#FFC200] text-black"
                            : "bg-[var(--panel-hover)] text-[var(--text-secondary)] cursor-not-allowed"
                        }`}
                      >
                        {saving === worker.id ? <Loader2 size={14} className="animate-spin" /> : null}
                        Saqlash
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New worker form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[var(--text-primary)] font-bold text-lg">Yangi xodim</h2>
              <button onClick={() => setShowForm(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={20} /></button>
            </div>
            <form onSubmit={createWorker} className="space-y-4">
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Ism</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10"
                  placeholder="Ism Familiya"
                />
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Telefon</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10 placeholder:text-[var(--text-secondary)]"
                  placeholder="+998901234567"
                  inputMode="tel"
                />
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Parol</Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] h-10"
                  placeholder="Kamida 6 ta belgi"
                  autoComplete="new-password"
                />
              </div>
              <div>
                <Label className="text-[var(--text-secondary)] text-xs mb-1.5 block">Filial</Label>
                <select
                  value={form.branchId}
                  onChange={(e) => setForm((f) => ({ ...f, branchId: e.target.value }))}
                  className="w-full h-10 rounded-lg bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 outline-none focus:border-[#FFD700]/50"
                >
                  <option value="" className="bg-[var(--bg-card)]">Filial tanlanmagan</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id} className="bg-[var(--bg-card)]">{b.nameUz}</option>
                  ))}
                </select>
              </div>
              <Button type="submit" disabled={creating} className="w-full h-11 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold">
                {creating ? <Loader2 size={16} className="animate-spin" /> : "Qo'shish"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
