export type EvidenceRef = {
  id: string;
  kind:
    | "screenshot"
    | "video"
    | "request"
    | "response"
    | "trace"
    | "log"
    | "metric";
  uri: string;
  runId: string;
  createdAt: string;
};

export function createEvidence(
  kind: EvidenceRef["kind"],
  uri: string,
  runId: string,
): EvidenceRef {
  return {
    id: crypto.randomUUID(),
    kind,
    uri,
    runId,
    createdAt: new Date().toISOString(),
  };
}
