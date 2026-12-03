import { describe, expect, it } from "vitest";
import { healthPayload } from "./health.js";
import { routeRequest } from "./server.js";

describe("control plane", () => {
  it("exposes a health payload", () => {
    expect(healthPayload("corr-1")).toEqual({
      service: "control-plane",
      status: "ok",
      schemaVersion: "1.0",
      correlationId: "corr-1",
    });
  });

  it("returns not-found for routes that are not implemented", () => {
    expect(routeRequest("GET", "/runs", "corr-2")).toEqual({
      status: 404,
      body: { error: "route_not_found", correlationId: "corr-2" },
    });
  });
});
