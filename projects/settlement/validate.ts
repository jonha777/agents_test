import { domainPluginSchema } from "@ai-test/domain-plugin";

const plugin = {
  pluginVersion: "0.1.0",
  contractVersion: "1.0",
  systemKey: "settlement",
  domainId: "settlement",
  displayName: "分账结算",
  knowledgeSpace: "settlement",
  scenarioRegistry: "projects/settlement/scenarios",
  fixtureFactory: "projects/settlement/fixtures",
  assertionRegistry: "projects/settlement/rules",
  apiContracts: ["projects/settlement/api/openapi.yaml"],
  performanceScenarios: ["projects/settlement/performance/settlement.js"],
};

domainPluginSchema.parse(plugin);
console.log(`Settlement Domain Pack valid: ${plugin.domainId}`);
