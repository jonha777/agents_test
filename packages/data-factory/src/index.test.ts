import { describe, expect, it } from "vitest";
import { InMemoryFixtureFactory } from "./index.js";

describe("fixture factory", () => {
  it("creates and cleans a run", async () => {
    const factory = new InMemoryFixtureFactory();
    const fixture = await factory.create("run-1", "standard");
    expect(fixture.runId).toBe("run-1");
    await factory.cleanup("run-1");
  });
});
