"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LogOut,
  User,
  UtensilsCrossed,
  ShoppingBag,
  LayoutDashboard,
  Search,
  Menu,
  X,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { CartIcon } from "@/components/cart/cart-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { BranchDropdown } from "@/components/branch/branch-dropdown";
import { BranchSelectModal } from "@/components/branch/branch-select-modal";
import { LangSwitcher } from "@/components/lang-switcher";
import { useSearchModal } from "@/store/search-modal-store";
import { useBranch } from "@/hooks/use-branch";
import { useLang, type Lang } from "@/contexts/lang-context";
import { useAuthModal } from "@/store/auth-modal-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LANGS: { code: Lang; flag: string; label: string }[] = [
  { code: "uz", flag: "🇺🇿", label: "UZ" },
  { code: "ru", flag: "🇷🇺", label: "RU" },
];

export function Navbar() {
  const { data: session } = useSession();
  const { open: openAuth } = useAuthModal();
  const router = useRouter();
  const { t, lang, setLang } = useLang();
  const { selectedBranch } = useBranch();
  const openSearch = useSearchModal((s) => s.open);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  // Close the mobile drawer on Escape + lock body scroll while it is open.
  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const isStaff = session?.user?.role === "ADMIN" || session?.user?.role === "WORKER";
  const panelHref = session?.user?.role === "ADMIN" ? "/admin" : "/worker/orders";

  function go(href: string) {
    setDrawerOpen(false);
    router.push(href);
  }

  return (
    <>
      <nav className="sticky top-0 z-40 w-full bg-[var(--nav-bg)] backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-3">
        {/* Logo */}
        <Link href="/" className="shrink-0">
          <span className="text-xl font-black tracking-[0.2em] text-[#FFD700]">TANAKA</span>
        </Link>

        {/* Branch selector — tablet / desktop only */}
        <div className="hidden md:flex flex-1 min-w-0 max-w-[220px]">
          <BranchDropdown />
        </div>

        <div className="flex-1" />

        {/* Menu link — tablet / desktop only */}
        <Link
          href="/menu"
          className="hidden md:flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors font-medium"
        >
          <UtensilsCrossed size={16} aria-hidden="true" />
          {t("Menyu", "Меню")}
        </Link>

        {/* Theme toggle — tablet / desktop only */}
        <div className="hidden md:flex">
          <ThemeToggle />
        </div>

        {/* Auth — tablet / desktop only */}
        <div className="hidden md:flex">
          {session ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={t("Hisob menyusi", "Меню аккаунта")}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-[#FFD700] hover:bg-[#FFC200] transition-colors"
              >
                <span className="text-sm font-black text-black">
                  {session.user?.name?.[0]?.toUpperCase() ?? "U"}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-primary)] min-w-48"
              >
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold truncate">{session.user?.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    {session.user?.phone ?? session.user?.email}
                  </p>
                </div>
                <DropdownMenuSeparator className="bg-[var(--border)]" />
                <DropdownMenuItem onClick={() => router.push("/orders")} className="gap-2 cursor-pointer">
                  <ShoppingBag size={14} />
                  {t("Buyurtmalarim", "Мои заказы")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/profile")} className="gap-2 cursor-pointer">
                  <User size={14} />
                  {t("Profil", "Профиль")}
                </DropdownMenuItem>
                {isStaff && (
                  <DropdownMenuItem onClick={() => router.push(panelHref)} className="gap-2 cursor-pointer">
                    <LayoutDashboard size={14} />
                    {t("Panel", "Панель")}
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-[var(--border)]" />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="gap-2 text-red-400 cursor-pointer focus:text-red-400"
                >
                  <LogOut size={14} />
                  {t("Chiqish", "Выход")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              onClick={() => openAuth("/menu")}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-2"
            >
              {t("Kirish", "Войти")}
            </button>
          )}
        </div>

        {/* Search — always visible */}
        <button
          onClick={openSearch}
          aria-label={t("Qidiruv", "Поиск")}
          className="flex items-center justify-center w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] hover:border-[#FFD700]/50 transition-colors"
        >
          <Search size={17} aria-hidden="true" />
        </button>

        {/* Language switcher — tablet / desktop only */}
        <div className="hidden md:flex">
          <LangSwitcher />
        </div>

        {/* Cart — always visible */}
        <Link href="/cart">
          <CartIcon />
        </Link>

        {/* Hamburger — mobile only */}
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label={t("Menyuni ochish", "Открыть меню")}
          aria-expanded={drawerOpen}
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] hover:border-[#FFD700]/50 transition-colors"
        >
          <Menu size={18} aria-hidden="true" />
        </button>
      </div>
      </nav>

      <BranchSelectModal open={branchModalOpen} onOpenChange={setBranchModalOpen} />

      {/* Mobile bottom drawer — outside <nav> so `fixed` is relative to the
          viewport (the navbar's backdrop-blur would otherwise contain it) */}
      <div
        className={`md:hidden fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!drawerOpen}
      >
        {/* Backdrop — full screen */}
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Sheet */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("Menyu", "Меню")}
          className={`absolute inset-x-0 bottom-0 z-[51] max-h-[85vh] overflow-y-auto bg-[var(--bg-card)] border-t-2 border-[#FFD700] rounded-t-2xl shadow-2xl p-5 pb-8 transition-transform duration-300 ${
            drawerOpen ? "translate-y-0" : "translate-y-full"
          }`}
        >
          {/* Drag handle */}
          <div
            className="w-10 h-1 rounded-full bg-[var(--text-secondary)]/40 mx-auto mb-4"
            aria-hidden="true"
          />

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-[var(--text-primary)] font-bold">{t("Menyu", "Меню")}</span>
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label={t("Yopish", "Закрыть")}
              className="w-8 h-8 rounded-full bg-[var(--panel-hover)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Branch */}
          <div className="mb-4">
            <p className="text-[var(--text-secondary)] text-xs mb-1.5">{t("Filial", "Филиал")}</p>
            <button
              onClick={() => {
                setDrawerOpen(false);
                setBranchModalOpen(true);
              }}
              className="w-full flex items-center gap-2 h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-left"
            >
              <MapPin size={16} className="text-[#FFD700] shrink-0" aria-hidden="true" />
              <span className="flex-1 text-sm text-[var(--text-primary)] truncate">
                {selectedBranch ? selectedBranch.nameUz : t("Filial tanlang", "Выбрать филиал")}
              </span>
              <ChevronDown size={14} className="text-[var(--text-secondary)]" aria-hidden="true" />
            </button>
          </div>

          {/* Language + Theme */}
          <div className="flex items-end gap-4 mb-4">
            <div className="flex-1">
              <p className="text-[var(--text-secondary)] text-xs mb-1.5">{t("Til", "Язык")}</p>
              <div className="flex gap-2">
                {LANGS.map((l) => {
                  const active = lang === l.code;
                  return (
                    <button
                      key={l.code}
                      onClick={() => setLang(l.code)}
                      aria-pressed={active}
                      className={`flex-1 h-10 rounded-xl border flex items-center justify-center gap-1.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#FFD700] text-black border-[#FFD700]"
                          : "border-[var(--border)] text-[var(--text-primary)]"
                      }`}
                    >
                      <span aria-hidden="true">{l.flag}</span>
                      {l.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-[var(--text-secondary)] text-xs mb-1.5">{t("Mavzu", "Тема")}</p>
              <ThemeToggle />
            </div>
          </div>

          <div className="h-px bg-[var(--border)] my-3" />

          {/* Auth */}
          {session ? (
            <div className="space-y-1">
              <div className="px-1 pb-2">
                <p className="text-[var(--text-primary)] font-semibold text-sm truncate">
                  {session.user?.name}
                </p>
                <p className="text-[var(--text-secondary)] text-xs truncate">
                  {session.user?.phone ?? session.user?.email}
                </p>
              </div>
              <DrawerRow
                icon={<ShoppingBag size={18} aria-hidden="true" />}
                label={t("Buyurtmalarim", "Мои заказы")}
                onClick={() => go("/orders")}
              />
              <DrawerRow
                icon={<User size={18} aria-hidden="true" />}
                label={t("Profil", "Профиль")}
                onClick={() => go("/profile")}
              />
              {isStaff && (
                <DrawerRow
                  icon={<LayoutDashboard size={18} aria-hidden="true" />}
                  label={t("Panel", "Панель")}
                  onClick={() => go(panelHref)}
                />
              )}
              <DrawerRow
                icon={<LogOut size={18} aria-hidden="true" />}
                label={t("Chiqish", "Выход")}
                danger
                onClick={() => {
                  setDrawerOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
              />
            </div>
          ) : (
            <button
              onClick={() => {
                setDrawerOpen(false);
                openAuth("/menu");
              }}
              className="w-full h-11 rounded-xl bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold transition-colors"
            >
              {t("Kirish", "Войти")}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function DrawerRow({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-1 h-11 rounded-xl hover:bg-[var(--panel-hover)] transition-colors ${
        danger ? "text-red-400" : "text-[var(--text-primary)]"
      }`}
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
