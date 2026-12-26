// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  isLocalSupabaseUrl,
  isSafeDevelopmentTestEmail,
  validateTransactionalEmailForEnvironment,
} from "@/lib/auth/email-testing";

describe("Auth transactional email test safeguards", () => {
  it("recognizes local Supabase URLs", () => {
    expect(isLocalSupabaseUrl("http://127.0.0.1:54321")).toBe(true);
    expect(isLocalSupabaseUrl("http://localhost:54321")).toBe(true);
    expect(isLocalSupabaseUrl("https://project.supabase.co")).toBe(false);
  });

  it("allows reserved test domains", () => {
    expect(isSafeDevelopmentTestEmail("qa@example.com")).toBe(true);
    expect(isSafeDevelopmentTestEmail("qa@test.local")).toBe(true);
  });

  it("blocks real addresses during hosted development auth testing", () => {
    expect(validateTransactionalEmailForEnvironment("person@gmail.com", {
      nodeEnv: "development",
      supabaseUrl: "https://project.supabase.co",
    }).valid).toBe(false);
  });

  it("allows test domains when local Supabase is used", () => {
    expect(validateTransactionalEmailForEnvironment("qa@example.com", {
      nodeEnv: "development",
      supabaseUrl: "http://127.0.0.1:54321",
    }).valid).toBe(true);
  });

  it("does not block real addresses in production", () => {
    expect(validateTransactionalEmailForEnvironment("person@gmail.com", {
      nodeEnv: "production",
      supabaseUrl: "https://project.supabase.co",
    }).valid).toBe(true);
  });
});
