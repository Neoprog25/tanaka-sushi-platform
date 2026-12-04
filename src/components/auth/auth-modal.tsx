"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { TelegramLoginButton } from "@/components/auth/telegram-login-button";
import { useAuthModal } from "@/store/auth-modal-store";
import { useLang } from "@/contexts/lang-context";

const inputCls =
  "bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FFD700] focus:ring-[#FFD700]/20 h-11";

// ── Login sub-form ──────────────────────────────────────────────

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useLang();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (identifier.trim().length < 3) errs.identifier = "Telefon raqamini kiriting";
    if (password.length < 6) errs.password = "Kamida 6 ta belgi";
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setIsSubmitting(true);
    try {
      const res = await signIn("credentials", {
        identifier: identifier.trim(),
        password,
        redirect: false,
      });
      if (res?.error) {
        toast.error("Telefon/email yoki parol noto'g'ri");
        return;
      }
      toast.success("Xush kelibsiz!");
      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      <div className="space-y-1.5">
        <Label className="text-[var(--text-secondary)] text-sm">{t("Telefon raqam", "Номер телефона")}</Label>
        <Input
          placeholder="+998 XX XXX XX XX"
          autoComplete="tel"
          inputMode="tel"
          className={inputCls}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        {errors.identifier && (
          <p className="text-red-400 text-xs">{errors.identifier}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-[var(--text-secondary)] text-sm">{t("Parol", "Пароль")}</Label>
        <div className="relative">
          <Input
            type={showPw ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="current-password"
            className={`${inputCls} pr-11`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-secondary)] transition-colors"
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-red-400 text-xs">{errors.password}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold transition-colors"
      >
        {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : t("Kirish", "Войти")}
      </Button>

      <div className="flex items-center gap-3 pt-1">
        <div className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-[var(--text-secondary)] text-xs">{t("yoki", "или")}</span>
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <TelegramLoginButton />
    </form>
  );
}

// ── Register sub-form ───────────────────────────────────────────

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Ism kamida 2 ta harf";
    if (identifier.trim().length < 3) errs.identifier = "Telefon raqamini kiriting";
    if (password.length < 6) errs.password = "Kamida 6 ta belgi";
    if (password !== confirm) errs.confirm = "Parollar mos emas";
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          identifier: identifier.trim(),
          password,
        }),
      });
      if (!res.ok) {
        const body = await res.json();
        toast.error(body.error ?? "Xato yuz berdi");
        return;
      }
      const signInRes = await signIn("credentials", {
        identifier: identifier.trim(),
        password,
        redirect: false,
      });
      if (signInRes?.error) {
        toast.error("Ro'yxatdan o'tdingiz, qayta kirish kerak");
        return;
      }
      toast.success("Xush kelibsiz! 🎉");
      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      <div className="space-y-1.5">
        <Label className="text-[var(--text-secondary)] text-sm">{t("Ismingiz", "Имя")}</Label>
        <Input
          placeholder="Ism Familiya"
          autoComplete="name"
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {errors.name && (
          <p className="text-red-400 text-xs">{errors.name}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-[var(--text-secondary)] text-sm">{t("Telefon raqam", "Номер телефона")}</Label>
        <Input
          placeholder="+998 XX XXX XX XX"
          autoComplete="tel"
          inputMode="tel"
          className={inputCls}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        {errors.identifier && (
          <p className="text-red-400 text-xs">{errors.identifier}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-[var(--text-secondary)] text-sm">{t("Parol", "Пароль")}</Label>
        <div className="relative">
          <Input
            type={showPw ? "text" : "password"}
            placeholder="Kamida 6 ta belgi"
            autoComplete="new-password"
            className={`${inputCls} pr-11`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-secondary)] transition-colors"
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-red-400 text-xs">{errors.password}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-[var(--text-secondary)] text-sm">{t("Parolni tasdiqlang", "Подтвердите пароль")}</Label>
        <Input
          type={showPw ? "text" : "password"}
          placeholder="Parolni qaytaring"
          autoComplete="new-password"
          className={inputCls}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {errors.confirm && (
          <p className="text-red-400 text-xs">{errors.confirm}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold transition-colors"
      >
        {isSubmitting ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          t("Ro'yxatdan o'tish", "Регистрация")
        )}
      </Button>
    </form>
  );
}

// ── Modal ───────────────────────────────────────────────────────

export function AuthModal() {
  const { isOpen, callbackUrl, close } = useAuthModal();
  const router = useRouter();
  const { t } = useLang();
  const [tab, setTab] = useState<"login" | "register">("login");

  function handleSuccess() {
    close();
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-primary)] max-w-md p-0 overflow-hidden">
        {/* Brand header */}
        <div className="bg-[var(--bg-primary)] px-8 py-5 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black tracking-[0.2em] text-[#FFD700]">
              TANAKA
            </span>
            <div className="h-5 w-px bg-white/15" />
            <DialogTitle className="text-[var(--text-secondary)] text-sm font-normal">
              {t("Davom etish uchun kiring", "Войдите, чтобы продолжить")}
            </DialogTitle>
          </div>
        </div>

        <div className="px-8 pb-8">
          {/* Tab switcher */}
          <div className="flex mt-6 bg-white/5 border border-[var(--border)] rounded-xl p-1 h-11 gap-1">
            <button
              type="button"
              onClick={() => setTab("login")}
              className={`flex-1 rounded-lg text-sm transition-all ${
                tab === "login"
                  ? "bg-[#FFD700] text-black font-bold"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-secondary)]"
              }`}
            >
              {t("Kirish", "Войти")}
            </button>
            <button
              type="button"
              onClick={() => setTab("register")}
              className={`flex-1 rounded-lg text-sm transition-all ${
                tab === "register"
                  ? "bg-[#FFD700] text-black font-bold"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-secondary)]"
              }`}
            >
              {t("Ro'yxatdan o'tish", "Регистрация")}
            </button>
          </div>

          {/* Form content */}
          {tab === "login" ? (
            <LoginForm onSuccess={handleSuccess} />
          ) : (
            <RegisterForm onSuccess={handleSuccess} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
