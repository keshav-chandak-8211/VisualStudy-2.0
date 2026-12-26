// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import LoginPage from "@/app/auth/login/page";
import RegisterPage from "@/app/auth/register/page";
import { ThemeProvider } from "@/components/shared/theme-provider";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Auth pages", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders login page with email and password fields", () => {
    render(
      <ThemeProvider>
        <LoginPage />
      </ThemeProvider>,
    );

    expect(screen.getByPlaceholderText("name@example.com")).toBeInTheDocument();
    expect(
      document.querySelector('input[type="password"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /forgot password/i })).toBeInTheDocument();
  });

  it("renders register page with name, email, and password fields", () => {
    render(
      <ThemeProvider>
        <RegisterPage />
      </ThemeProvider>,
    );

    expect(screen.getByPlaceholderText("John Doe")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("name@example.com")).toBeInTheDocument();
    expect(
      document.querySelector('input[type="password"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument();
  });

});
