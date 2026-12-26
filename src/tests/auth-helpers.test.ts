// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("Auth helpers", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("auth module exports getCurrentUser, requireAuth, isAuthenticated, signOutUser, getCurrentProfile", async () => {
    const mod = await import("@/lib/supabase/auth");
    expect(typeof mod.getCurrentUser).toBe("function");
    expect(typeof mod.requireAuth).toBe("function");
    expect(typeof mod.isAuthenticated).toBe("function");
    expect(typeof mod.signOutUser).toBe("function");
    expect(typeof mod.getCurrentProfile).toBe("function");
  });

  it("storage module exports uploadDocument, getDocumentSignedUrl, deleteDocument, getBrowserStorageClient, getStorageBucket", async () => {
    const mod = await import("@/lib/supabase/storage");
    expect(typeof mod.uploadDocument).toBe("function");
    expect(typeof mod.getDocumentSignedUrl).toBe("function");
    expect(typeof mod.deleteDocument).toBe("function");
    expect(typeof mod.getBrowserStorageClient).toBe("function");
    expect(typeof mod.getStorageBucket).toBe("function");
  });
});
