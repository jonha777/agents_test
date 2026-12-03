import { describe, expect, it } from "vitest";
import { StubWebExecutor } from "./index.js";

describe("web runner", () => {
  it("returns evidence from the stub", async () => {
    const screenshot = await new StubWebExecutor().screenshot("home");
    expect(screenshot).toContain("stub://");
  });
});
