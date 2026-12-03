import { domainPluginSchema } from "@ai-test/domain-plugin";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

function assertPath(relativePath: string): void {
  if (!existsSync(resolve(repoRoot, relativePath))) {
    throw new Error(`Domain reference does not exist: ${relativePath}`);
  }
}

const manifest = domainPluginSchema.parse({
  pluginVersion: "0.1.0",
  contractVersion: "1.0",
  systemKey: "hyy",
  domainId: "operations",
  displayName: "运营系统",
  knowledgeSpace: "operations",
  scenarioRegistry: "projects/operations/scenarios",
  fixtureFactory: "projects/operations/fixtures",
  assertionRegistry: "projects/operations/rules",
  apiContracts: [],
  performanceScenarios: [],
});

assertPath(manifest.scenarioRegistry);
assertPath(manifest.fixtureFactory);
assertPath(manifest.assertionRegistry);
assertPath("projects/operations/scenarios/inspection/inspection-submit.yaml");

console.log("Operations Domain Pack valid: operations");
