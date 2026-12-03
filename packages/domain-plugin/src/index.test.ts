import { describe, expect, it } from "vitest";
import { domainPluginSchema } from "./index.js";

describe("domain plugin", () => {
  it("validates a domain manifest", () => {
    expect(
      domainPluginSchema.parse({
        pluginVersion: "0.1.0",
        contractVersion: "1.0",
        systemKey: "demo",
        domainId: "demo",
        displayName: "Demo",
        knowledgeSpace: "demo",
        scenarioRegistry: "scenarios",
        fixtureFactory: "fixtures",
        assertionRegistry: "rules",
      }).domainId,
    ).toBe("demo");
  });

  it("rejects unknown manifest fields", () => {
    expect(() =>
      domainPluginSchema.parse({
        pluginVersion: "0.1.0",
        contractVersion: "1.0",
        systemKey: "demo",
        domainId: "demo",
        displayName: "Demo",
        knowledgeSpace: "demo",
        scenarioRegistry: "scenarios",
        fixtureFactory: "fixtures",
        assertionRegistry: "rules",
        unexpected: true,
      }),
    ).toThrow();
  });
});
