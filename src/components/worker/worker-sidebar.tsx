"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, ClipboardList, LogOut, ChefHat } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Role } from "@prisma/client";

interface WorkerSidebarProps {
  user: {
    name?: string | null;
    role: Role;
    branchId?: string | null;
  };
  branchName?: string | null;
}

const NAV = [
  { href: "/worker", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { href: "/worker/orders", icon: ClipboardList, label: "Buyurtmalar", exact: false },
];

function isActive(pathname: string, href: string, exact: boolean) {
  return exact ? pathname === href : pathname.startsWith(href);
}

export function WorkerSidebar({ user, branchName }: WorkerSidebarProps) {
  const pathname = usePathname();
  const branchLabel = branchName ? `${branchName} filiali` : "Worker panel";

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-[var(--sidebar-bg)] border-r border-[var(--border)] z-30">
        {/* Brand */}
        <div className="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFD700]/15 flex items-center justify-center">
              <ChefHat size={18} className="text-[#FFD700]" />
            </div>
            <div className="min-w-0">
              <p className="text-[var(--text-primary)] font-black text-sm tracking-wide">TANAKA</p>
              <p className="text-[#FFD700] text-xs font-semibold truncate">{branchLabel}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* User */}
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <p className="text-[var(--text-primary)] font-semibold text-sm truncate">
            {user.name ?? "Xodim"}
          </p>
          <p className="text-[var(--text-secondary)] text-xs mt-0.5">{user.role}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, icon: Icon, label, exact }) => {
            const active = isActive(pathname, href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FFD700] text-black"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--panel-hover)]"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-[var(--border)]">
          <button
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/8 transition-colors"
          >
            <LogOut size={18} />
            Chiqish
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 h-14 bg-[var(--sidebar-bg)] border-b border-[var(--border)]">
        <div className="w-8 h-8 rounded-lg bg-[#FFD700]/15 flex items-center justify-center shrink-0">
          <ChefHat size={15} className="text-[#FFD700]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[var(--text-primary)] font-black text-sm tracking-wide leading-none">TANAKA</p>
          <p className="text-[#FFD700] text-[11px] font-semibold truncate leading-tight">{branchLabel}</p>
        </div>
        <ThemeToggle />
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
        >
          <LogOut size={17} />
        </button>
      </header>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex bg-[var(--sidebar-bg)] border-t border-[var(--border)]">
        {NAV.map(({ href, icon: Icon, label, exact }) => {
          const active = isActive(pathname, href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-semibold transition-colors ${
                active ? "text-[#FFD700]" : "text-[var(--text-secondary)]"
              }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
