import { describe, expect, it } from "vitest";
import { createEvidence } from "./index.js";

describe("evidence", () => {
  it("creates a traceable evidence reference", () => {
    const evidence = createEvidence("screenshot", "stub://image", "run-1");
    expect(evidence.runId).toBe("run-1");
    expect(evidence.kind).toBe("screenshot");
  });
});
