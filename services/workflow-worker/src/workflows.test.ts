import { describe, expect, it } from "vitest";
import { inspectionE2EWorkflow } from "./workflows.js";

describe("workflow contract", () => {
  it("returns a traceable run result", async () => {
    const result = await inspectionE2EWorkflow({
      schemaVersion: "1.0",
      correlationId: "corr-1",
      runId: "run-1",
      systemKey: "hyy",
      projectId: "operations",
      domainId: "operations",
      knowledgeVersion: "draft",
    });
    expect(result.status).toBe("scaffold-ready");
  });
});
