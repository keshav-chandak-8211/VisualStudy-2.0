import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/state-view";

describe("UI primitives", () => {
  it("renders Button and handles clicks", () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Save Diagram
      </Button>
    );

    fireEvent.click(screen.getByRole("button", { name: "Save Diagram" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders semantic coverage badges with both symbol and label", () => {
    render(
      <div>
        <Badge variant="covered">Covered</Badge>
        <Badge variant="partial">Partial</Badge>
        <Badge variant="missing">Missing</Badge>
      </div>
    );

    expect(screen.getByText("Covered")).toBeInTheDocument();
    expect(screen.getByText("Partial")).toBeInTheDocument();
    expect(screen.getByText("Missing")).toBeInTheDocument();
    expect(screen.getByText("✓")).toBeInTheDocument();
    expect(screen.getByText("◐")).toBeInTheDocument();
    expect(screen.getByText("!")).toBeInTheDocument();
  });

  it("renders loading, empty, and error states with actionable callbacks", () => {
    const onEmptyAction = vi.fn();
    const onRetry = vi.fn();

    render(
      <div>
        <LoadingState />
        <EmptyState
          title="No PDFs uploaded"
          description="Upload a textbook PDF to start."
          actionLabel="Upload PDF"
          onAction={onEmptyAction}
        />
        <ErrorState
          title="Processing failed"
          description="Could not extract text."
          onAction={onRetry}
        />
      </div>
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Upload PDF" }));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onEmptyAction).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
