export function isLocalSupabaseUrl(value: string | undefined): boolean {
  if (!value) return false;
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(?:\/|$)/i.test(value);
}

export function isSafeDevelopmentTestEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (
    normalized.endsWith("@example.com") ||
    normalized.endsWith("@example.org") ||
    normalized.endsWith("@example.net") ||
    normalized.endsWith("@test.local")
  );
}

export function validateTransactionalEmailForEnvironment(
  email: string,
  input: {
    nodeEnv?: string;
    supabaseUrl?: string;
  } = {
    nodeEnv: process.env.NODE_ENV,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  },
): { valid: true } | { valid: false; error: string } {
  const normalized = email.trim();
  if (!normalized) return { valid: false, error: "Email is required." };

  const production = input.nodeEnv === "production";
  if (production || isLocalSupabaseUrl(input.supabaseUrl)) {
    return { valid: true };
  }

  if (input.nodeEnv === "test" || input.nodeEnv === "development") {
    if (!isSafeDevelopmentTestEmail(normalized)) {
      return {
        valid: false,
        error:
          "Development auth emails must use an example.com, example.org, example.net, or test.local address. Use local Supabase + Mailpit for real-email UI testing.",
      };
    }
  }

  return { valid: true };
}
