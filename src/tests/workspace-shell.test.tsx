import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import WorkspacePage from "@/app/workspace/page";
import { ThemeProvider } from "@/components/shared/theme-provider";

vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace",
}));

describe("WorkspacePage shell and theme", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
    window.localStorage.clear();
  });

  it("toggles light and dark themes on the root element", () => {
    render(
      <ThemeProvider>
        <WorkspacePage />
      </ThemeProvider>
    );

    const themeBtn = screen.getByRole("button", { name: "Switch to dark theme" });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    const lightBtn = screen.getByRole("button", { name: "Switch to light theme" });
    fireEvent.click(lightBtn);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("collapses, expands, and switches tabs in the right inspector", () => {
    render(
      <ThemeProvider>
        <WorkspacePage />
      </ThemeProvider>
    );

    expect(screen.getByRole("complementary", { name: "Study inspector" })).toBeInTheDocument();
    expect(screen.getByText("Original Textbook Excerpt")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Coverage" }));
    expect(screen.getByText("Stomatal Regulation (Guard Cells)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Collapse inspector" }));
    expect(
      screen.queryByRole("complementary", { name: "Study inspector" })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open Source & Coverage/i }));
    expect(screen.getByRole("complementary", { name: "Study inspector" })).toBeInTheDocument();
  });
});
