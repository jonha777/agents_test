import { describe, expect, it } from "vitest";
import { MockAppExecutor } from "./index.js";

describe("app runner", () => {
  it("supports the app driver contract", async () => {
    const driver = new MockAppExecutor();
    await driver.launch();
    expect(await driver.screenshot("home")).toContain("mock-app://");
  });
});
