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
  AI_MAX_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(30000),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Parses and validates public environment variables safe for client usage.
 */
export function parsePublicEnv(input: Record<string, string | undefined>): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: input.NEXT_PUBLIC_APP_URL || undefined,
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY,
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
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: input.SUPABASE_SERVICE_ROLE_KEY,
    AI_PROVIDER: input.AI_PROVIDER || undefined,
    AI_MODEL: input.AI_MODEL,
    NVIDIA_API_KEY: input.NVIDIA_API_KEY,
    AI_MAX_RETRIES: input.AI_MAX_RETRIES || undefined,
    AI_REQUEST_TIMEOUT_MS: input.AI_REQUEST_TIMEOUT_MS || undefined,
  });
}
