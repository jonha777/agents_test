import { describe, expect, it } from "vitest";
import { assertEqual, assertPerformance } from "./index.js";

describe("assertions", () => {
  it("evaluates deterministic results", () => {
    expect(assertEqual("business", "ok", "ok").passed).toBe(true);
    expect(assertPerformance("p95", 80, 100).passed).toBe(true);
  });
});
