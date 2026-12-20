import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--vs-accent)] text-[var(--vs-accent-foreground)] hover:bg-[var(--vs-accent-hover)] border border-transparent",
  secondary:
    "bg-[var(--vs-accent-soft)] text-[var(--vs-accent)] hover:opacity-90 border border-transparent",
  outline:
    "bg-[var(--vs-surface)] text-[var(--vs-text)] border border-[var(--vs-border)] hover:bg-[var(--vs-surface-muted)]",
  ghost:
    "bg-transparent text-[var(--vs-text-muted)] hover:bg-[var(--vs-surface-muted)] hover:text-[var(--vs-text)] border border-transparent",
  danger:
    "bg-[var(--vs-danger-bg)] text-[var(--vs-danger-text)] border border-transparent hover:opacity-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-4 text-sm gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vs-accent)] disabled:pointer-events-none disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
