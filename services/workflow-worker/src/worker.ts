import { inspectionE2EWorkflow } from "./workflows.js";

const result = await inspectionE2EWorkflow({
  schemaVersion: "1.0",
  correlationId: `corr-${Date.now()}`,
  runId: `run-${Date.now()}`,
  systemKey: process.env.TEST_SYSTEM_KEY || "hyy",
  projectId: process.env.TEST_PROJECT_ID || "operations",
  domainId: "operations",
  knowledgeVersion: "draft",
});

console.log(JSON.stringify(result));
