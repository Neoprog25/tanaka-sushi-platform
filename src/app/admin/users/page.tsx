"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, UserCog } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import type { Role } from "@prisma/client";

interface Branch { id: string; nameUz: string; }
interface AdminUser {
  id: string; name: string | null; phone: string | null; email: string | null;
  role: Role; isActive: boolean; branchId: string | null;
  createdAt: string; branch: { nameUz: string } | null;
}

const ROLES: Role[] = ["CUSTOMER", "WORKER", "ADMIN"];

// Shared dropdown styling: dark surface, white text, rounded, yellow focus ring.
const SELECT_CLS =
  "bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none cursor-pointer transition-colors focus:border-[#FFD700] focus:ring-2 focus:ring-[#FFD700]/20 disabled:cursor-not-allowed disabled:opacity-50";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/users").then((r) => r.json()),
      fetch("/api/admin/branches").then((r) => r.json()),
    ]).then(([u, b]: [AdminUser[], Branch[]]) => {
      setUsers(u);
      setBranches(b);
    }).finally(() => setLoading(false));
  }, []);

  async function updateUser(userId: string, data: { role?: Role; branchId?: string | null; isActive?: boolean }) {
    setUpdating(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const updated: AdminUser = await res.json();
      if (!res.ok) {
        toast.error((updated as { error?: string }).error ?? "Xato");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    } finally {
      setUpdating(null);
    }
  }

  const filtered = users.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.phone?.includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 lg:p-6 pb-28 lg:pb-10">
      <div className="flex items-center gap-3 mb-5">
        <UserCog size={22} className="text-[#FFD700]" />
        <h1 className="text-[var(--text-primary)] font-black text-2xl">Foydalanuvchilar</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <Input
            placeholder="Ism, telefon yoki email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[var(--panel-hover)] border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] pl-9 h-10"
          />
        </div>
        <div className="flex gap-2">
          {(["ALL", ...ROLES] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                roleFilter === r
                  ? "bg-[#FFD700] text-black border-[#FFD700]"
                  : "text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border)]"
              }`}
            >
              {r === "ALL" ? "Barchasi" : r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="text-[#FFD700] animate-spin" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="text-left text-[var(--text-secondary)] text-xs border-b border-[var(--border)]">
                <th className="pb-3 pr-4 font-medium">Foydalanuvchi</th>
                <th className="pb-3 pr-4 font-medium">Rol</th>
                <th className="pb-3 pr-4 font-medium">Filial</th>
                <th className="pb-3 pr-4 font-medium">Holat</th>
                <th className="pb-3 font-medium">Ro&apos;yxatdan o&apos;tgan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filtered.map((user) => (
                <tr key={user.id} className={updating === user.id ? "opacity-50" : ""}>
                  <td className="py-3 pr-4">
                    <p className="text-[var(--text-primary)] text-sm font-medium">{user.name ?? "—"}</p>
                    <p className="text-[var(--text-secondary)] text-xs">{user.phone ?? user.email ?? "—"}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={user.role}
                      disabled={updating === user.id}
                      onChange={(e) => updateUser(user.id, { role: e.target.value as Role })}
                      className={SELECT_CLS}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r} className="bg-[var(--bg-card)] text-[var(--text-primary)]">{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    {/* Branch only applies to workers — hidden for ADMIN/CUSTOMER */}
                    {user.role === "WORKER" ? (
                      <select
                        value={user.branchId ?? ""}
                        disabled={updating === user.id}
                        onChange={(e) =>
                          updateUser(user.id, { branchId: e.target.value || null })
                        }
                        className={SELECT_CLS}
                      >
                        <option value="" className="bg-[var(--bg-card)]">— Filial yo&apos;q —</option>
                        {branches.map((b) => (
                          <option key={b.id} value={b.id} className="bg-[var(--bg-card)]">{b.nameUz}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-[var(--text-secondary)] text-xs">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      onClick={() => updateUser(user.id, { isActive: !user.isActive })}
                      disabled={updating === user.id}
                      className={`text-xs px-2 py-1 rounded-lg border font-semibold transition-colors ${
                        user.isActive
                          ? "text-green-400 bg-green-400/10 border-green-400/20 hover:bg-green-400/20"
                          : "text-red-400 bg-red-400/10 border-red-400/20 hover:bg-red-400/20"
                      }`}
                    >
                      {user.isActive ? "Faol" : "Bloklangan"}
                    </button>
                  </td>
                  <td className="py-3 text-[var(--text-secondary)] text-xs">
                    {new Date(user.createdAt).toLocaleDateString("uz-UZ", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
