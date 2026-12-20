import type { HTMLAttributes } from "react";

export type BadgeVariant = "neutral" | "accent" | "covered" | "partial" | "missing";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, { classes: string; symbol?: string }> = {
  neutral: {
    classes: "bg-[var(--vs-surface-muted)] text-[var(--vs-text-muted)]",
  },
  accent: {
    classes: "bg-[var(--vs-accent-soft)] text-[var(--vs-accent)]",
  },
  covered: {
    classes: "bg-[var(--vs-success-bg)] text-[var(--vs-success-text)]",
    symbol: "✓",
  },
  partial: {
    classes: "bg-[var(--vs-warn-bg)] text-[var(--vs-warn-text)]",
    symbol: "◐",
  },
  missing: {
    classes: "bg-[var(--vs-danger-bg)] text-[var(--vs-danger-text)]",
    symbol: "!",
  },
};

export function Badge({ variant = "neutral", className = "", children, ...props }: BadgeProps) {
  const { classes, symbol } = variantStyles[variant];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-semibold ${classes} ${className}`}
      {...props}
    >
      {symbol ? <span aria-hidden="true">{symbol}</span> : null}
      {children}
    </span>
  );
}
