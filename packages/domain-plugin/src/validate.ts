import { domainPluginSchema } from "./index.js";

const candidate = {
  pluginVersion: "0.1.0",
  contractVersion: "1.0",
  systemKey: process.argv[2] === "settlement" ? "settlement" : "hyy",
  domainId: process.argv[2] ?? "operations",
  displayName: "Demo domain",
  knowledgeSpace: process.argv[2] ?? "operations",
  scenarioRegistry: "projects/operations/scenarios",
  fixtureFactory: "projects/operations/fixtures",
  assertionRegistry: "projects/operations/rules",
  apiContracts: [],
  performanceScenarios: [],
};

domainPluginSchema.parse(candidate);
console.log(`Domain contract valid: ${candidate.domainId}`);
