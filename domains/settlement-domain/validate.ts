import { domainPluginSchema } from "@ai-test/domain-plugin";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

function assertPath(relativePath: string): void {
  if (!existsSync(resolve(repoRoot, relativePath))) {
    throw new Error(`Domain reference does not exist: ${relativePath}`);
  }
}

const manifest = domainPluginSchema.parse({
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
});

assertPath(manifest.scenarioRegistry);
assertPath(manifest.fixtureFactory);
assertPath(manifest.assertionRegistry);
for (const contract of manifest.apiContracts) {
  const document = parseYaml(
    readFileSync(resolve(repoRoot, contract), "utf8"),
  ) as { openapi?: string; paths?: unknown };
  if (!document.openapi || !document.paths) {
    throw new Error(`Invalid OpenAPI contract: ${contract}`);
  }
}
for (const scenario of manifest.performanceScenarios) {
  assertPath(scenario);
}

console.log("Settlement Domain Pack valid: settlement");
