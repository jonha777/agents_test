import { createServer } from "node:http";
import { once } from "node:events";
import { FetchApiExecutor } from "@ai-test/api-runner";
import { assertEqual } from "@ai-test/assertions";

const server = createServer((request, response) => {
  response.setHeader("content-type", "application/json");
  if (request.url === "/inspection/tasks" && request.method === "POST") {
    response.writeHead(201);
    response.end(JSON.stringify({ task: { status: "pending" } }));
    return;
  }
  response.writeHead(500);
  response.end(JSON.stringify({ error: "unexpected request" }));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");

try {
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Fake service did not expose a port");
  const api = new FetchApiExecutor({
    baseUrl: `http://127.0.0.1:${address.port}`,
  });
  const created = await api.request({
    method: "POST",
    url: "/inspection/tasks",
    body: { status: "pending" },
  });
  const success = assertEqual("api-status", created.status, 201);
  if (!success.passed) throw new Error(success.message);

  const unexpected = await api.request({ method: "GET", url: "/unexpected" });
  const failedAssertion = assertEqual("api-status", unexpected.status, 200);
  if (failedAssertion.passed)
    throw new Error("Expected the fake service assertion to fail");

  console.log(
    JSON.stringify(
      { mode: "fake-service-integration", success, failedAssertion },
      null,
      2,
    ),
  );
} finally {
  server.close();
  await once(server, "close");
}
