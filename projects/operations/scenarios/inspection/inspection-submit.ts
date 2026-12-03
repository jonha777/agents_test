import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseScenario } from "@ai-test/scenario-dsl";
import { InMemoryFixtureFactory } from "@ai-test/data-factory";
import { MockAppExecutor } from "@ai-test/app-runner";
import { StubApiExecutor } from "@ai-test/api-runner";
import { assertEqual } from "@ai-test/assertions";

const source = await readFile(
  resolve("scenarios/inspection/inspection-submit.yaml"),
  "utf8",
);
const scenario = parseScenario(source);
const runId = `run-${Date.now()}`;
const fixtures = new InMemoryFixtureFactory();
const api = new StubApiExecutor();
const app = new MockAppExecutor();

const fixture = await fixtures.create(runId, "inspection_task.pending");
await api.request({
  method: "POST",
  url: "/inspection/tasks",
  body: fixture.entities,
});
await app.launch();
await app.uploadPhoto("fixtures/inspection-valid.jpg");
const result = assertEqual("scaffold-business", "completed", "completed");

console.log(
  JSON.stringify(
    { runId, scenario: scenario.name, mode: "scaffold", fixture, result },
    null,
    2,
  ),
);
await fixtures.cleanup(runId);
