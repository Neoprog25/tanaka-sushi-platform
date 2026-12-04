"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { TelegramLoginButton } from "@/components/auth/telegram-login-button";

const schema = z.object({
  identifier: z.string().min(3, "Telefon raqamini kiriting"),
  password: z.string().min(6, "Kamida 6 ta belgi"),
});

type FormData = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [showPassword, setShowPassword] = useState(false);
  const { status } = useSession();

  // Redirect already-authenticated users away from the login page
  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    const res = await signIn("credentials", {
      identifier: data.identifier,
      password: data.password,
      redirect: false,
    });

    if (res?.error) {
      toast.error("Telefon/email yoki parol noto'g'ri");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      {/* Brand */}
      <div className="text-center mb-8">
        <Link href="/">
          <span className="text-4xl font-black tracking-[0.2em] text-[#FFD700]">
            TANAKA
          </span>
        </Link>
        <p className="text-[var(--text-secondary)] text-sm mt-1 tracking-widest uppercase">
          Sushi Roll
        </p>
      </div>

      {/* Card */}
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-2xl">
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Kirish</h1>
        <p className="text-[var(--text-secondary)] text-sm mb-8">
          Hisobingizga kiring
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Identifier */}
          <div className="space-y-2">
            <Label htmlFor="identifier" className="text-[var(--text-secondary)] text-sm font-medium">
              Telefon raqam
            </Label>
            <Input
              id="identifier"
              placeholder="+998 XX XXX XX XX"
              autoComplete="tel"
              inputMode="tel"
              className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FFD700] focus:ring-[#FFD700]/20 h-12"
              {...register("identifier")}
            />
            {errors.identifier && (
              <p className="text-red-400 text-xs">{errors.identifier.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password" className="text-[var(--text-secondary)] text-sm font-medium">
              Parol
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                className="bg-white/5 border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FFD700] focus:ring-[#FFD700]/20 h-12 pr-12"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-secondary)] transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 text-xs">{errors.password.message}</p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 bg-[#FFD700] hover:bg-[#FFC200] text-black font-bold text-base transition-colors mt-2"
          >
            {isSubmitting ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              "Kirish"
            )}
          </Button>
        </form>

        {/* Telegram login */}
        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-[var(--text-secondary)] text-xs">yoki</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>
        <TelegramLoginButton />

        {/* Footer */}
        <p className="text-center text-[var(--text-secondary)] text-sm mt-6">
          Hisobingiz yo&apos;qmi?{" "}
          <Link
            href={`/auth/register${callbackUrl !== "/" ? `?callbackUrl=${callbackUrl}` : ""}`}
            className="text-[#FFD700] hover:text-[#FFC200] font-medium transition-colors"
          >
            Ro&apos;yxatdan o&apos;ting
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
