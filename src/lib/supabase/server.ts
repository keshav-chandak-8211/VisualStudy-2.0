import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Creates a type-safe, request-scoped Supabase client for Server Components,
 * Server Actions, and Route Handlers.
 *
 * Uses only public credentials with the caller's session cookies so
 * PostgreSQL Row Level Security (RLS) is always enforced.
 * Never uses the service-role key.
 */
export async function createServerSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("createServerSupabaseClient must only be called on the server.");
  }

  const { url, anonKey } = getSupabasePublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is not permitted.
          // Session refresh is handled in src/middleware.ts.
        }
      },
    },
  });
}
