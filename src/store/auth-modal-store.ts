"use client";

import { create } from "zustand";

interface AuthModalStore {
  isOpen: boolean;
  callbackUrl: string;
  open: (callbackUrl?: string) => void;
  close: () => void;
}

export const useAuthModal = create<AuthModalStore>((set) => ({
  isOpen: false,
  callbackUrl: "/",
  open: (callbackUrl = "/") => set({ isOpen: true, callbackUrl }),
  close: () => set({ isOpen: false }),
}));
