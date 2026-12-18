// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { parsePublicEnv, parseServerEnv } from "@/lib/env";

describe("environment validation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("applies safe defaults when optional variables are omitted", () => {
    const env = parseServerEnv({});

    expect(env.NODE_ENV).toBe("development");
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(env.AI_PROVIDER).toBe("mock");
    expect(env.AI_MAX_RETRIES).toBe(2);
    expect(env.AI_REQUEST_TIMEOUT_MS).toBe(30000);
  });

  it("rejects invalid URLs in public configuration", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_APP_URL: "not-a-valid-url",
      })
    ).toThrow();
  });

  it("accepts valid Supabase and NVIDIA Build server configuration", () => {
    const env = parseServerEnv({
      NODE_ENV: "production",
      NEXT_PUBLIC_APP_URL: "https://visualstudy.example.com",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      AI_PROVIDER: "nvidia",
      AI_MODEL: "nvidia/llama-3.1-nemotron-70b-instruct",
      NVIDIA_API_KEY: "nvapi-test",
      AI_MAX_RETRIES: "3",
      AI_REQUEST_TIMEOUT_MS: "45000",
    });

    expect(env.AI_PROVIDER).toBe("nvidia");
    expect(env.AI_MAX_RETRIES).toBe(3);
    expect(env.AI_REQUEST_TIMEOUT_MS).toBe(45000);
  });

  it("refuses to run parseServerEnv in browser environments", () => {
    vi.stubGlobal("window", {});

    expect(() => parseServerEnv({})).toThrow("parseServerEnv must only be called on the server.");
  });
});
