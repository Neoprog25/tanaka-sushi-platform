"use client";

import { create } from "zustand";

interface SearchModalStore {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

/** Lets the navbar and the Telegram bottom nav share one search overlay. */
export const useSearchModal = create<SearchModalStore>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
