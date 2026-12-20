import type { ReactNode } from "react";
import { Button } from "./button";

interface StateViewProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

export function LoadingState({
  title = "Loading study material",
  description = "Preparing your workspace...",
}: Partial<StateViewProps>) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 text-center"
    >
      <div
        aria-hidden="true"
        className="mb-3 h-5 w-5 animate-spin rounded-full border-2 border-[var(--vs-border)] border-t-[var(--vs-accent)]"
      />
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--vs-text-muted)]">{description}</p>
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction, icon }: StateViewProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 text-center">
      {icon ? <div className="mb-2 text-lg text-[var(--vs-text-muted)]">{icon}</div> : null}
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--vs-text-muted)]">{description}</p>
      {actionLabel && onAction ? (
        <Button className="mt-4" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  actionLabel = "Try again",
  onAction,
}: StateViewProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 text-center"
    >
      <span
        aria-hidden="true"
        className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--vs-danger-bg)] text-xs font-bold text-[var(--vs-danger-text)]"
      >
        !
      </span>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--vs-text-muted)]">{description}</p>
      {onAction ? (
        <Button className="mt-4" variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
