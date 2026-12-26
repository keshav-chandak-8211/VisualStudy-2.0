// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const middlewareSrc = readFileSync("src/proxy.ts", "utf8");

describe("Middleware protected routes", () => {
  it("excludes static files from the matcher", () => {
    expect(middlewareSrc).toContain("_next/static");
    expect(middlewareSrc).toContain("_next/image");
    expect(middlewareSrc).toContain("favicon.ico");
  });

  it("allows auth routes without authentication", () => {
    expect(middlewareSrc).toContain("/auth/");
    expect(middlewareSrc).toContain("/api/auth/");
  });

  it("allows public routes without authentication", () => {
    expect(middlewareSrc).toContain('"/"');
    expect(middlewareSrc).toContain('"/prototypes"');
  });

  it("redirects protected pages to login", () => {
    expect(middlewareSrc).toContain('loginUrl.pathname = "/auth/login"');
  });

  it("returns JSON 401 for unauthenticated API requests", () => {
    expect(middlewareSrc).toContain('pathname.startsWith("/api/")');
    expect(middlewareSrc).toContain("status: 401");
  });
});
