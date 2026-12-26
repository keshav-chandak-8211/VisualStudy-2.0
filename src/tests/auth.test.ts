// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isSupabaseConfigured, getSupabasePublicEnv } from "@/lib/env";

describe("Authentication environment configuration", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("isSupabaseConfigured returns true when Supabase URL and anon key are set", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      }),
    ).toBe(true);
  });

  it("isSupabaseConfigured returns false when Supabase is not configured", () => {
    expect(isSupabaseConfigured({})).toBe(false);
  });

  it("getSupabasePublicEnv throws when Supabase is not configured", () => {
    expect(() => getSupabasePublicEnv({})).toThrow("Supabase is not configured");
  });
});
