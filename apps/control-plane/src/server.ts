import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { healthPayload } from "./health.js";

const port = Number(process.env.PORT || 4100);
export function routeRequest(
  method: string | undefined,
  url: string | undefined,
  correlationId: string = randomUUID(),
): { status: number; body: unknown } {
  if (method === "GET" && (url === "/health" || url === "/health/")) {
    return { status: 200, body: healthPayload(correlationId) };
  }
  return { status: 404, body: { error: "route_not_found", correlationId } };
}

export const server = createServer((request, response) => {
  const correlationId =
    request.headers["x-correlation-id"]?.toString() || randomUUID();
  const result = routeRequest(request.method, request.url, correlationId);
  response.statusCode = result.status;
  response.setHeader("content-type", "application/json");
  response.setHeader("x-correlation-id", correlationId);
  response.end(JSON.stringify(result.body));
});

if (process.argv[1]?.endsWith("server.ts") && process.env.NODE_ENV !== "test") {
  server.listen(port, () => console.log(`Control Plane listening on ${port}`));
}
