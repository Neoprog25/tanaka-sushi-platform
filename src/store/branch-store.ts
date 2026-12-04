"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BranchWithDistance } from "@/types";

interface BranchStore {
  selectedBranch: BranchWithDistance | null;
  setSelectedBranch: (branch: BranchWithDistance | null) => void;
}

export const useBranchStore = create<BranchStore>()(
  persist(
    (set) => ({
      selectedBranch: null,
      setSelectedBranch: (branch) => set({ selectedBranch: branch }),
    }),
    { name: "tanaka-branch" }
  )
);
