export type InspectionWorkflowInput = {
  schemaVersion: string;
  correlationId: string;
  runId: string;
  systemKey: string;
  projectId: string;
  domainId: string;
  knowledgeVersion: string;
};

export async function inspectionE2EWorkflow(
  input: InspectionWorkflowInput,
): Promise<{ runId: string; status: string }> {
  for (const [name, value] of Object.entries(input)) {
    if (typeof value !== "string" || !value.trim())
      throw new Error(`Missing workflow input: ${name}`);
  }
  return { runId: input.runId, status: "scaffold-ready" };
}

export async function knowledgeIngestionWorkflow(input: {
  schemaVersion: string;
  correlationId: string;
  systemKey: string;
  sourceId: string;
  contentHash: string;
  knowledgeSpace: string;
}): Promise<{ sourceId: string; status: string }> {
  for (const [name, value] of Object.entries(input)) {
    if (typeof value !== "string" || !value.trim())
      throw new Error(`Missing workflow input: ${name}`);
  }
  return { sourceId: input.sourceId, status: "draft" };
}
