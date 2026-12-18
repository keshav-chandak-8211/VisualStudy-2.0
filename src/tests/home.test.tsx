import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders the M0 foundation heading", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "VisualStudy 2.0" })).toBeInTheDocument();
    expect(screen.getByText(/Milestone M0/i)).toBeInTheDocument();
  });
});
