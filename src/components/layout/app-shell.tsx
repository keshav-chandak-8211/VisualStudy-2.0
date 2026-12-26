"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

interface NavItem {
  href: string;
  label: string;
  symbol: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Workspaces", symbol: "▤" },
  { href: "/workspace", label: "Study Canvas", symbol: "◈" },
  { href: "/recall", label: "Active Recall", symbol: "↺" },
];

interface AppShellProps {
  children: ReactNode;
  contextLabel?: string;
  headerActions?: ReactNode;
  inspector?: ReactNode;
}

export function AppShell({ children, contextLabel, headerActions, inspector }: AppShellProps) {
  const pathname = usePathname();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    window.location.replace("/auth/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vs-bg)] text-[var(--vs-text)]">
      {/* Compact Studio Topbar */}
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--vs-border)] bg-[var(--vs-surface)] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[var(--vs-accent)] text-xs font-bold text-[var(--vs-accent-foreground)]">
              VS
            </span>
            <span className="text-sm font-semibold tracking-tight">VisualStudy</span>
          </Link>
          {contextLabel ? (
            <Badge variant="accent" className="hidden truncate sm:inline-flex">
              {contextLabel}
            </Badge>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {headerActions}
          {pathname !== "/auth/login" && pathname !== "/auth/register" ? (
            <Button variant="ghost" size="sm" onClick={logout}>
              Logout
            </Button>
          ) : null}
          <ThemeToggle />
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Compact Left Command Rail */}
        <nav
          aria-label="Primary navigation"
          className="flex shrink-0 items-center gap-1 border-b border-[var(--vs-border)] bg-[var(--vs-surface-muted)] px-3 py-1.5 md:w-14 md:flex-col md:border-b-0 md:border-r md:px-0 md:py-3"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors md:w-9 md:px-0 ${
                  isActive
                    ? "bg-[var(--vs-accent-soft)] text-[var(--vs-accent)]"
                    : "text-[var(--vs-text-muted)] hover:bg-[var(--vs-surface)] hover:text-[var(--vs-text)]"
                }`}
              >
                <span aria-hidden="true" className="text-sm">
                  {item.symbol}
                </span>
                <span className="md:sr-only">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Primary Content / Canvas */}
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>

        {/* Optional Collapsible Right Inspector */}
        {inspector}
      </div>
    </div>
  );
}
