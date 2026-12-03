import { describe, expect, it } from "vitest";
import {
  assertSystemKey,
  baseUrlEnvKey,
  defineProjectConfig,
  getSystem,
  namespaceAssetPath,
  normalizeEnvironment,
  resolveBaseUrl,
  validateNamespaceAsset,
} from "./index.js";

describe("environment configuration", () => {
  it("resolves a system base URL from a project prefix and environment", () => {
    expect(
      resolveBaseUrl({
        envPrefix: "HYY_CATER_API",
        environment: "PRE",
        env: { HYY_CATER_API_PRE_BASE_URL: "https://pre.example.com" },
      }),
    ).toBe("https://pre.example.com/");
    expect(baseUrlEnvKey("HYY_CATER_API", "pre")).toBe(
      "HYY_CATER_API_PRE_BASE_URL",
    );
    expect(
      resolveBaseUrl({
        envPrefix: "HYY_CATER_API",
        environment: "prod",
        env: { HYY_CATER_API_BASE_URL_PROD: "https://prod.example.com" },
      }),
    ).toBe("https://prod.example.com/");
  });

  it("rejects missing and invalid base URLs", () => {
    expect(() =>
      resolveBaseUrl({
        envPrefix: "OTHER_SYSTEM",
        environment: "test",
        env: {},
      }),
    ).toThrow("OTHER_SYSTEM_TEST_BASE_URL");
    expect(() =>
      resolveBaseUrl({
        envPrefix: "OTHER_SYSTEM",
        environment: "test",
        env: { OTHER_SYSTEM_TEST_BASE_URL: "not-a-url" },
      }),
    ).toThrow("absolute URL");
  });

  it("normalizes environment names and validates project metadata", () => {
    expect(normalizeEnvironment("pre-2")).toBe("pre-2");
    expect(() => normalizeEnvironment(" ")).toThrow("cannot be empty");
    expect(
      defineProjectConfig({
        projectId: "other-system",
        displayName: "Other System",
        domains: ["other"],
        environments: ["test", "pre", "prod"],
        systemKey: "hyy",
        baseUrlEnvPrefix: "OTHER_SYSTEM",
      }).projectId,
    ).toBe("other-system");
  });

  it("keeps system assets in prefixed namespaces", () => {
    expect(getSystem("HYY").systemName).toBe("慧运营系统");
    expect(assertSystemKey("fz")).toBe("fz");
    expect(namespaceAssetPath("hyy", "sources", "openapi.json")).toBe(
      "knowledge/systems/hyy/sources/hyy_openapi.json",
    );
    expect(() =>
      validateNamespaceAsset("hyy", "knowledge/systems/fz/sources/fz_rules.md"),
    ).toThrow("must start with knowledge/systems/hyy/");
    expect(() => namespaceAssetPath("hyy", "../sources", "rules.md")).toThrow(
      "Invalid knowledge area",
    );
    expect(() =>
      validateNamespaceAsset("hyy", "knowledge/systems/hyy/../fz/hyy_rules.md"),
    ).toThrow("traversal segments");
    expect(() => getSystem("unknown")).toThrow("Unknown systemKey");
  });
});
