"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  FolderOpen,
  Users,
  Tag,
  LogOut,
  ShieldCheck,
  MapPin,
  UserCog,
  ImageIcon,
  Megaphone,
  TrendingUp,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Role } from "@prisma/client";

interface AdminSidebarProps {
  user: { name?: string | null; role: Role };
}

const NAV = [
  { href: "/admin",              icon: LayoutDashboard, label: "Dashboard",        exact: true },
  { href: "/admin/orders",       icon: ClipboardList,   label: "Buyurtmalar",      exact: false },
  { href: "/admin/products",     icon: Package,         label: "Mahsulotlar",      exact: false },
  { href: "/admin/categories",   icon: FolderOpen,      label: "Kategoriyalar",    exact: false },
  { href: "/admin/branches",     icon: MapPin,          label: "Filiallar",        exact: false },
  { href: "/admin/workers",      icon: UserCog,         label: "Xodimlar",         exact: false },
  { href: "/admin/users",        icon: Users,           label: "Foydalanuvchilar", exact: false },
  { href: "/admin/promos",       icon: Tag,             label: "Promokodlar",      exact: false },
  { href: "/admin/banners",      icon: ImageIcon,       label: "Bannerlar",        exact: false },
  { href: "/admin/promotions",   icon: Megaphone,       label: "Aksiyalar",        exact: false },
  { href: "/admin/stats",        icon: TrendingUp,      label: "Statistika",       exact: false },
];

function MobileNavItem({
  href,
  icon: Icon,
  label,
  exact,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  exact: boolean;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={`flex-1 min-w-[56px] flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold transition-colors ${
        active ? "text-[#FFD700]" : "text-[var(--text-secondary)]"
      }`}
    >
      <Icon size={18} />
      <span className="truncate w-full text-center">{label.split(" ")[0]}</span>
    </Link>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  exact,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  exact: boolean;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
        active
          ? "bg-[#FFD700] text-black"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--panel-hover)]"
      }`}
    >
      <Icon size={17} />
      {label}
    </Link>
  );
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-[var(--sidebar-bg)] border-r border-[var(--border)] z-30">
        <div className="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFD700]/15 flex items-center justify-center">
              <ShieldCheck size={18} className="text-[#FFD700]" />
            </div>
            <div>
              <p className="text-[var(--text-primary)] font-black text-sm tracking-wide">TANAKA</p>
              <p className="text-[var(--text-secondary)] text-xs">Admin panel</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className="px-6 py-4 border-b border-[var(--border)]">
          <p className="text-[var(--text-primary)] font-semibold text-sm truncate">{user.name ?? "Admin"}</p>
          <p className="text-[#FFD700] text-xs mt-0.5 font-medium">{user.role}</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => (
            <NavItem key={item.href} {...item} />
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-[var(--border)]">
          <button
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/8 transition-colors"
          >
            <LogOut size={17} />
            Chiqish
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 h-14 bg-[var(--sidebar-bg)] border-b border-[var(--border)]">
        <div className="w-8 h-8 rounded-lg bg-[#FFD700]/15 flex items-center justify-center">
          <ShieldCheck size={15} className="text-[#FFD700]" />
        </div>
        <span className="text-[var(--text-primary)] font-black text-sm tracking-wide flex-1">TANAKA Admin</span>
        <ThemeToggle />
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="text-[var(--text-secondary)] hover:text-red-400 transition-colors"
        >
          <LogOut size={17} />
        </button>
      </header>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex bg-[var(--sidebar-bg)] border-t border-[var(--border)] overflow-x-auto">
        {NAV.map((item) => (
          <MobileNavItem key={item.href} {...item} />
        ))}
      </nav>
    </>
  );
}
