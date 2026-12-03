import { describe, expect, it } from "vitest";
import { parseScenario } from "./index.js";

describe("scenario DSL", () => {
  it("parses a valid scenario", () => {
    const scenario = parseScenario(
      "schemaVersion: '1.0'\ncorrelationId: corr-1\nsystemKey: hyy\nname: demo\ndomain: operations\nrisk: low\npreconditions:\n  - account_exists\nsteps:\n  - executor: api\n    action: login\n",
    );
    expect(scenario.name).toBe("demo");
    expect(scenario.preconditions).toEqual(["account_exists"]);
    expect(scenario.steps).toHaveLength(1);
  });

  it("rejects unknown fields instead of silently dropping them", () => {
    expect(() =>
      parseScenario(
        "schemaVersion: '1.0'\ncorrelationId: corr-1\nsystemKey: hyy\nname: demo\ndomain: operations\nrisk: low\nsteps:\n  - executor: api\n    action: login\nunexpected: true\n",
      ),
    ).toThrow();
  });
});
