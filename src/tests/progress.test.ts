import { describe, expect, it } from "vitest";
import { calculateRevisionIndicator } from "@/lib/progress/summary";

describe("M10 progress revision indicators", () => {
  it("keeps documents in processing until source ingestion is ready", () => {
    expect(calculateRevisionIndicator({
      documentStatus: "processing",
      coveragePercent: 100,
      recallAverage: 1,
      recallAttemptCount: 2,
    })).toBe("processing");
  });

  it("marks low coverage as needs revision", () => {
    expect(calculateRevisionIndicator({
      documentStatus: "ready",
      coveragePercent: 69,
      recallAverage: 0.8,
      recallAttemptCount: 2,
    })).toBe("needs-revision");
  });

  it("marks low recall average as needs revision", () => {
    expect(calculateRevisionIndicator({
      documentStatus: "ready",
      coveragePercent: 90,
      recallAverage: 0.64,
      recallAttemptCount: 1,
    })).toBe("needs-revision");
  });

  it("marks ready work as ready when coverage and recall are adequate", () => {
    expect(calculateRevisionIndicator({
      documentStatus: "ready",
      coveragePercent: 80,
      recallAverage: 0.8,
      recallAttemptCount: 2,
    })).toBe("ready");
  });
});
