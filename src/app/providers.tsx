"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/sonner";
import { AuthModal } from "@/components/auth/auth-modal";
import { LangProvider } from "@/contexts/lang-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <LangProvider>
        {children}
        <AuthModal />
        <Toaster position="top-right" theme="dark" richColors />
      </LangProvider>
    </SessionProvider>
  );
}
