"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/shared/theme-provider";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] px-4">
        {children}
      </div>
    </ThemeProvider>
  );
}
