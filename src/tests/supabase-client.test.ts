// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBrowserClient } from "@supabase/ssr";

const mockCreateBrowserClient = vi.mocked(createBrowserClient);

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: vi.fn(() => ({ client: true })),
  createServerClient: vi.fn(() => ({ client: true })),
}));

// createServerSupabaseClient reads cookies() before env validation (so
// prerendering bails to dynamic), so provide a request-scope stub here.
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ getAll: () => [], set: vi.fn() })),
}));

describe("Supabase client creation", () => {
  const savedUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const savedAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  beforeEach(() => {
    vi.resetModules();

    // Clear Supabase env vars so each test controls configuration.
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  afterEach(() => {
    vi.unstubAllGlobals();

    // Restore env vars.
    if (savedUrl) {
      process.env.NEXT_PUBLIC_SUPABASE_URL = savedUrl;
    } else {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    }
    if (savedAnonKey) {
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = savedAnonKey;
    } else {
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    }
  });

  it("createBrowserSupabaseClient throws when Supabase env vars are missing", async () => {
    const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");

    expect(() => createBrowserSupabaseClient()).toThrow(
      "Supabase is not configured"
    );
  });

  it("createBrowserSupabaseClient creates a client when env vars are set", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://proj.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    mockCreateBrowserClient.mockClear();

    const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");

    const client = createBrowserSupabaseClient();
    expect(client).toEqual({ client: true });
    expect(mockCreateBrowserClient).toHaveBeenCalledWith(
      "https://proj.supabase.co",
      "anon-key"
    );
  });

  it("createServerSupabaseClient throws in browser environments", async () => {
    vi.stubGlobal("window", {});

    const { createServerSupabaseClient } = await import("@/lib/supabase/server");

    await expect(createServerSupabaseClient()).rejects.toThrow(
      "createServerSupabaseClient must only be called on the server."
    );
  });

  it("createServerSupabaseClient throws when Supabase env vars are missing", async () => {
    const { createServerSupabaseClient } = await import("@/lib/supabase/server");

    await expect(createServerSupabaseClient()).rejects.toThrow(
      "Supabase is not configured"
    );
  });
});
