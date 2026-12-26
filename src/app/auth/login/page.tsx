"use client";

import { useState } from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/state-view";

interface LoginFormData {
  email: string;
  password: string;
}

function LoginContent() {
  const [formData, setFormData] = useState<LoginFormData>({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmationPending = searchParams.get("confirmation") === "pending";
  const nextParam = searchParams.get("next");
  const targetPath =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/workspace";

  const handleChange = (field: keyof LoginFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || result.error) {
        setError(result.error || "Login failed. Please try again.");
        setIsLoading(false);
        return;
      }

      // Full navigation ensures fresh session cookies are sent and bypasses stale unauthenticated Router Cache entries.
      if (typeof window !== "undefined") {
        window.location.assign(targetPath);
      } else {
        router.replace(targetPath);
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  async function resendConfirmation() {
    if (!formData.email.trim() || isResending) return;
    setIsResending(true);
    setResendStatus(null);
    try {
      const response = await fetch("/api/auth/resend-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not resend confirmation.");
      setResendStatus("Confirmation email sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend confirmation.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <div className="p-6">
        <h1 className="text-xl font-semibold text-center mb-6">Welcome back</h1>

        {confirmationPending ? (
          <div className="mb-6 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface-muted)] p-3 text-xs text-[var(--vs-text-muted)]">
            Account created. Confirm the verification email before signing in.
            {resendStatus ? <p className="mt-2">{resendStatus}</p> : null}
            <button
              type="button"
              onClick={resendConfirmation}
              disabled={isResending || !formData.email.trim()}
              className="mt-2 text-[var(--vs-accent)] hover:underline disabled:opacity-50"
            >
              {isResending ? "Resending..." : "Resend confirmation"}
            </button>
          </div>
        ) : null}

        {error && (
          <div className="mb-6">
            <ErrorState
              title="Login failed"
              description={error}
              actionLabel="Try again"
              onAction={() => setError(null)}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--vs-text-muted)]">
              Email address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              className="w-full rounded border border-[var(--vs-border)] bg-[var(--vs-surface)] px-3 py-2 text-sm focus:border-[var(--vs-accent)] focus:outline-none"
              placeholder="name@example.com"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--vs-text-muted)]">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              required
              className="w-full rounded border border-[var(--vs-border)] bg-[var(--vs-surface)] px-3 py-2 text-sm focus:border-[var(--vs-accent)] focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--vs-text-muted)]">
          Don&apos;t have an account?{" "}
          <a
            href="/auth/register"
            className="text-[var(--vs-accent)] hover:underline"
          >
            Create one
          </a>
        </p>
        <p className="mt-3 text-center text-xs">
          <a href="/auth/forgot-password" className="text-[var(--vs-accent)] hover:underline">
            Forgot password?
          </a>
        </p>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Card className="w-full max-w-md mx-auto"><div className="p-6">Loading...</div></Card>}>
      <LoginContent />
    </Suspense>
  );
}
