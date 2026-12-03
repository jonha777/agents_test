import { defineProjectConfig } from "@ai-test/config";

export default defineProjectConfig({
  projectId: "operations",
  displayName: "运营系统",
  domains: ["operations"],
  environments: ["test", "pre", "prod"],
  systemKey: "hyy",
  baseUrlEnvPrefix: "HYY_CATER_API",
});
