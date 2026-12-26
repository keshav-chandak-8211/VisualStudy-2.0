import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional().or(z.literal("")),
});

const serverEnvSchema = publicEnvSchema.extend({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional().or(z.literal("")),
  AI_PROVIDER: z.enum(["mock", "nvidia", "openai"]).default("mock"),
  AI_MODEL: z.string().optional().or(z.literal("")),
  NVIDIA_API_KEY: z.string().min(1).optional().or(z.literal("")),
  OPENAI_API_KEY: z.string().min(1).optional().or(z.literal("")),
  OPENAI_API_BASE_URL: z.string().url().optional().or(z.literal("")),
  AI_MAX_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(30000),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export interface SupabasePublicEnv {
  url: string;
  anonKey: string;
}

const supabasePublicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional().or(z.literal("")),
});

/**
 * Returns true when both public Supabase environment variables are present
 * and pass schema validation.
 */
export function isSupabaseConfigured(
  input: Record<string, string | undefined> = {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }
): boolean {
  const result = supabasePublicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  });

  if (!result.success) {
    return false;
  }

  return Boolean(result.data.NEXT_PUBLIC_SUPABASE_URL && result.data.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Parses and requires the public Supabase URL and anon key.
 * Throws a clear configuration error if either value is missing or invalid.
 */
export function getSupabasePublicEnv(
  input: Record<string, string | undefined> = {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }
): SupabasePublicEnv {
  const parsed = supabasePublicEnvSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  });

  if (!parsed.NEXT_PUBLIC_SUPABASE_URL || !parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
    );
  }

  return {
    url: parsed.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

/**
 * Parses and validates public environment variables safe for client usage.
 */
export function parsePublicEnv(input: Record<string, string | undefined>): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: input.NEXT_PUBLIC_APP_URL?.trim() || undefined,
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  });
}

/**
 * Parses and validates server-only environment variables.
 * Must never be imported in client components.
 */
export function parseServerEnv(input: Record<string, string | undefined>): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("parseServerEnv must only be called on the server.");
  }

  return serverEnvSchema.parse({
    NODE_ENV: input.NODE_ENV || undefined,
    NEXT_PUBLIC_APP_URL: input.NEXT_PUBLIC_APP_URL || undefined,
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
    SUPABASE_SERVICE_ROLE_KEY: input.SUPABASE_SERVICE_ROLE_KEY?.trim(),
    AI_PROVIDER: input.AI_PROVIDER?.trim() || undefined,
    AI_MODEL: input.AI_MODEL?.trim(),
    NVIDIA_API_KEY: input.NVIDIA_API_KEY?.trim(),
    OPENAI_API_KEY: input.OPENAI_API_KEY?.trim(),
    OPENAI_API_BASE_URL: input.OPENAI_API_BASE_URL?.trim(),
    AI_MAX_RETRIES: input.AI_MAX_RETRIES || undefined,
    AI_REQUEST_TIMEOUT_MS: input.AI_REQUEST_TIMEOUT_MS || undefined,
  });
}
