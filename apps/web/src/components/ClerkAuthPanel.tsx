"use client";

import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import { clerkAppearance, clerkAppearanceDark } from "@/lib/clerk-appearance";

type Props = {
  children: ReactNode;
};

export function ClerkAuthPanel({ children }: Props) {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-[420px] animate-fade-in">{children}</div>
    </div>
  );
}

export function useClerkAppearance() {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? clerkAppearanceDark : clerkAppearance;
}
