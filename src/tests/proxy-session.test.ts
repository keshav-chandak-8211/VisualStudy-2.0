// @vitest-environment node
import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isSupabaseConfigured } from "@/lib/env";

const mockUpdateSession = vi.fn();
vi.mock("@/lib/supabase/middleware", () => ({
  updateSession: (...args: unknown[]) => mockUpdateSession(...args),
}));

import { proxy } from "@/proxy";

describe("Proxy session and redirect handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("treats Supabase as configured even if NEXT_PUBLIC_APP_URL is invalid or whitespace-padded", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_APP_URL: "not-a-url",
        NEXT_PUBLIC_SUPABASE_URL: "  https://project.supabase.co  ",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "  anon-key  ",
      }),
    ).toBe(true);
  });

  it("bypasses updateSession for /api/auth/* and /auth/callback", async () => {
    const loginReq = new NextRequest("https://app.example.com/api/auth/login", { method: "POST" });
    const loginRes = await proxy(loginReq);
    expect(loginRes.status).toBe(200);
    expect(mockUpdateSession).not.toHaveBeenCalled();

    const callbackReq = new NextRequest("https://app.example.com/auth/callback?code=abc");
    const callbackRes = await proxy(callbackReq);
    expect(callbackRes.status).toBe(200);
    expect(mockUpdateSession).not.toHaveBeenCalled();
  });

  it("preserves refreshed session cookies on protected routes and API requests", async () => {
    const refreshedResponse = NextResponse.next();
    refreshedResponse.cookies.set("sb-access-token", "refreshed-jwt", {
      path: "/",
      sameSite: "lax",
      secure: true,
    });

    mockUpdateSession.mockResolvedValue({
      response: refreshedResponse,
      user: { id: "user-123" },
    });

    const workspaceRes = await proxy(new NextRequest("https://app.example.com/workspace"));
    expect(workspaceRes.status).toBe(200);
    expect(workspaceRes.cookies.get("sb-access-token")?.value).toBe("refreshed-jwt");

    const apiRes = await proxy(new NextRequest("https://app.example.com/api/workspaces"));
    expect(apiRes.status).toBe(200);
    expect(apiRes.cookies.get("sb-access-token")?.value).toBe("refreshed-jwt");
  });

  it("redirects authenticated users away from /auth/login while preserving cookies", async () => {
    const refreshedResponse = NextResponse.next();
    refreshedResponse.cookies.set("sb-access-token", "fresh-token", { path: "/" });

    mockUpdateSession.mockResolvedValue({
      response: refreshedResponse,
      user: { id: "user-123" },
    });

    const res = await proxy(new NextRequest("https://app.example.com/auth/login"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://app.example.com/workspace");
    expect(res.cookies.get("sb-access-token")?.value).toBe("fresh-token");
  });

  it("redirects unauthenticated protected page requests to login and returns 401 for APIs", async () => {
    mockUpdateSession.mockResolvedValue({
      response: NextResponse.next(),
      user: null,
    });

    const pageRes = await proxy(new NextRequest("https://app.example.com/upload"));
    expect(pageRes.status).toBe(307);
    expect(pageRes.headers.get("location")).toBe("https://app.example.com/auth/login?next=%2Fupload");

    const apiRes = await proxy(new NextRequest("https://app.example.com/api/documents/upload"));
    expect(apiRes.status).toBe(401);
  });
});
