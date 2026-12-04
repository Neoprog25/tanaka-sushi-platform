"use client";

import { useBranchStore } from "@/store/branch-store";

export function useBranch() {
  const { selectedBranch, setSelectedBranch } = useBranchStore();
  return { selectedBranch, setSelectedBranch };
}
