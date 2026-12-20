// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getSupabasePublicEnv,
  isSupabaseConfigured,
  parsePublicEnv,
  parseServerEnv,
} from "@/lib/env";

describe("Supabase environment validation", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("isSupabaseConfigured returns true when URL and anon key are valid", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      })
    ).toBe(true);
  });

  it("isSupabaseConfigured returns false when Supabase URL is missing", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      })
    ).toBe(false);
  });

  it("isSupabaseConfigured returns false when Supabase anon key is missing", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      })
    ).toBe(false);
  });

  it("getSupabasePublicEnv throws when Supabase is not configured", () => {
    expect(() => getSupabasePublicEnv({})).toThrow(
      "Supabase is not configured"
    );
  });

  it("getSupabasePublicEnv returns url and anon key when configured", () => {
    const env = getSupabasePublicEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
    });

    expect(env.url).toBe("https://proj.supabase.co");
    expect(env.anonKey).toBe("anon-key");
  });

  it("parsePublicEnv does not include service-role key (never exposed to browser)", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
    });

    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe("https://proj.supabase.co");
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe("anon-key");
  });

  it("rejects invalid Supabase URL", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "not-a-valid-url",
      })
    ).toThrow();
  });

  it("parseServerEnv accepts service-role key server-side", () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
    });

    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBe("service-role-key");
  });

  it("refuses parseServerEnv in browser environments", () => {
    vi.stubGlobal("window", {});

    expect(() => parseServerEnv({})).toThrow(
      "parseServerEnv must only be called on the server."
    );
  });

  it("service-role key is optional in server schema", () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
    });

    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
  });
});
