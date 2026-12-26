// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("Database access functions", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("profiles module exports getProfile and upsertProfile", async () => {
    const { getProfile, upsertProfile } = await import("@/lib/db/profiles");
    expect(typeof getProfile).toBe("function");
    expect(typeof upsertProfile).toBe("function");
  });

  it("workspaces module exports CRUD functions", async () => {
    const mod = await import("@/lib/db/workspaces");
    expect(typeof mod.listWorkspaces).toBe("function");
    expect(typeof mod.getWorkspace).toBe("function");
    expect(typeof mod.createWorkspace).toBe("function");
    expect(typeof mod.updateWorkspace).toBe("function");
    expect(typeof mod.deleteWorkspace).toBe("function");
  });

  it("documents module exports CRUD functions", async () => {
    const mod = await import("@/lib/db/documents");
    expect(typeof mod.listDocuments).toBe("function");
    expect(typeof mod.getDocument).toBe("function");
    expect(typeof mod.createDocument).toBe("function");
    expect(typeof mod.updateDocument).toBe("function");
    expect(typeof mod.deleteDocument).toBe("function");
  });

  it("db index re-exports all functions", async () => {
    const mod = await import("@/lib/db");
    expect(typeof mod.getProfile).toBe("function");
    expect(typeof mod.listWorkspaces).toBe("function");
    expect(typeof mod.listDocuments).toBe("function");
  });
});
