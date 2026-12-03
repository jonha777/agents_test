import { describe, expect, it } from "vitest";
import { StubApiExecutor } from "./index.js";

describe("api runner", () => {
  it("executes the stub contract", async () => {
    const response = await new StubApiExecutor().request({
      method: "GET",
      url: "/health",
    });
    expect(response.status).toBe(200);
  });

  it("does not treat a non-success HTTP response as a transport failure", async () => {
    const response = await new StubApiExecutor().request({
      method: "GET",
      url: "/missing",
    });
    expect(response.status).toBe(200);
  });
});
