"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/state-view";

interface RegisterFormData {
  email: string;
  password: string;
  displayName: string;
}

export default function RegisterPage() {
  const [formData, setFormData] = useState<RegisterFormData>({ email: "", password: "", displayName: "" });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleChange = (field: keyof RegisterFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || result.error) {
        setError(result.error || "Registration failed. Please try again.");
        setIsLoading(false);
        return;
      }

      if (result.requiresEmailConfirmation) {
        router.push("/auth/login?confirmation=pending");
      } else {
        router.push("/workspace");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <div className="p-6">
        <h1 className="text-xl font-semibold text-center mb-6">Create your account</h1>

        {error && (
          <div className="mb-6">
            <ErrorState
              title="Registration failed"
              description={error}
              actionLabel="Try again"
              onAction={() => setError(null)}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--vs-text-muted)]">
              Full name
            </label>
            <input
              type="text"
              name="displayName"
              value={formData.displayName}
              onChange={(e) => handleChange("displayName", e.target.value)}
              required
              className="w-full rounded border border-[var(--vs-border)] bg-[var(--vs-surface)] px-3 py-2 text-sm focus:border-[var(--vs-accent)] focus:outline-none"
              placeholder="John Doe"
            />
          </div>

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
              minLength={8}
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
            {isLoading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--vs-text-muted)]">
          Already have an account?{" "}
          <a
            href="/auth/login"
            className="text-[var(--vs-accent)] hover:underline"
          >
            Sign in
          </a>
        </p>
      </div>
    </Card>
  );
}
