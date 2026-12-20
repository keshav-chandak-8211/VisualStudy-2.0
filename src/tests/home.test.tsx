import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/page";
import { ThemeProvider } from "@/components/shared/theme-provider";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("DashboardPage", () => {
  it("renders the Spatial Studio dashboard and workspaces", () => {
    render(
      <ThemeProvider>
        <DashboardPage />
      </ThemeProvider>
    );

    expect(screen.getByRole("heading", { name: "Workspaces" })).toBeInTheDocument();
    expect(screen.getByText("Class 10 — Biology")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeInTheDocument();
  });
});
