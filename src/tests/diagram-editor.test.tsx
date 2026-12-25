import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  createPhotosynthesisDiagram,
  DiagramEditor,
} from "@/components/visual/diagram-editor";

describe("DiagramEditor", () => {
  it("supports selection, label editing, node creation, deletion, and undo", () => {
    render(<DiagramEditor initialDiagram={createPhotosynthesisDiagram()} />);

    fireEvent.click(screen.getByRole("button", { name: "Sunlight" }));
    const label = screen.getByRole("textbox", { name: "Label" });
    fireEvent.change(label, { target: { value: "Light source" } });
    fireEvent.blur(label);
    expect(screen.getByRole("button", { name: "Light source" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add node" }));
    expect(screen.getByRole("button", { name: "New concept" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.queryByRole("button", { name: "New concept" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("button", { name: "New concept" })).toBeInTheDocument();
  });

  it("shows save feedback", () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Not authenticated." }),
    }));
    render(<DiagramEditor initialDiagram={createPhotosynthesisDiagram()} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("button", { name: "Saving..." })).toBeInTheDocument();
  });
});
