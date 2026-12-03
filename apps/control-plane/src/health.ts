export function healthPayload(correlationId: string = "health") {
  return {
    service: "control-plane",
    status: "ok",
    schemaVersion: "1.0",
    correlationId,
  } as const;
}
