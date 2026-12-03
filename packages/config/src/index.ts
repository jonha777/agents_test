export type EnvironmentVariables = Record<string, string | undefined>;

export const standardEnvironments = ["test", "pre", "prod"] as const;
export type StandardEnvironment = (typeof standardEnvironments)[number];

export const systemRegistry = {
  hyy: {
    systemKey: "hyy",
    systemName: "慧运营系统",
    projectId: "operations",
  },
  fz: {
    systemKey: "fz",
    systemName: "分享系统",
    projectId: "fz-platform",
  },
  settlement: {
    systemKey: "settlement",
    systemName: "结算系统",
    projectId: "finance-platform",
  },
} as const;

export type SystemKey = keyof typeof systemRegistry;

export function getSystem(systemKey: string) {
  const normalized = systemKey.trim().toLowerCase();
  const system = systemRegistry[normalized as SystemKey];
  if (!system) throw new Error(`Unknown systemKey: ${systemKey}`);
  return system;
}

export function assertSystemKey(systemKey: string): SystemKey {
  return getSystem(systemKey).systemKey;
}

export function namespaceAssetPath(
  systemKey: string,
  area: string,
  fileName: string,
): string {
  const system = getSystem(systemKey);
  const normalizedArea = area
    .trim()
    .replaceAll("\\", "/")
    .replace(/^\/+|\/+$/g, "");
  const normalizedFile = fileName.trim().replaceAll("\\", "/").split("/").pop();
  if (!normalizedArea) throw new Error("Knowledge area cannot be empty");
  if (!/^[a-z][a-z0-9-]*$/.test(normalizedArea))
    throw new Error(`Invalid knowledge area: ${area}`);
  if (!normalizedFile) throw new Error("Knowledge file name cannot be empty");
  const prefixedFile = normalizedFile.startsWith(`${system.systemKey}_`)
    ? normalizedFile
    : `${system.systemKey}_${normalizedFile}`;
  return `knowledge/systems/${system.systemKey}/${normalizedArea}/${prefixedFile}`;
}

export function validateNamespaceAsset(
  systemKey: string,
  relativePath: string,
): void {
  const system = getSystem(systemKey);
  const normalizedPath = relativePath.replaceAll("\\", "/").replace(/^\/+/, "");
  if (
    normalizedPath.split("/").some((segment) => [".", ".."].includes(segment))
  )
    throw new Error(
      `Asset path cannot contain traversal segments: ${relativePath}`,
    );
  const prefix = `knowledge/systems/${system.systemKey}/`;
  if (!normalizedPath.startsWith(prefix))
    throw new Error(`Asset path must start with ${prefix}: ${relativePath}`);
  const fileName = normalizedPath.split("/").pop() ?? "";
  if (!fileName.startsWith(`${system.systemKey}_`))
    throw new Error(
      `Asset file name must start with ${system.systemKey}_: ${relativePath}`,
    );
}

export type ResolveBaseUrlOptions = {
  envPrefix: string;
  environment: string;
  env?: EnvironmentVariables;
};

export function normalizeEnvironment(environment: string): string {
  const normalized = environment.trim().toLowerCase();
  if (!normalized) throw new Error("Environment name cannot be empty");
  if (!/^[a-z][a-z0-9-]*$/.test(normalized))
    throw new Error(
      `Invalid environment name: ${environment}. Use letters, numbers, or hyphens.`,
    );
  return normalized;
}

export function baseUrlEnvKey(envPrefix: string, environment: string): string {
  const prefix = envPrefix.trim().toUpperCase();
  if (!prefix || !/^[A-Z][A-Z0-9_]*$/.test(prefix))
    throw new Error(`Invalid base URL environment prefix: ${envPrefix}`);
  return `${prefix}_${normalizeEnvironment(environment).toUpperCase().replaceAll("-", "_")}_BASE_URL`;
}

export function resolveBaseUrl({
  envPrefix,
  environment,
  env = process.env,
}: ResolveBaseUrlOptions): string {
  const key = baseUrlEnvKey(envPrefix, environment);
  const legacyKey = `${envPrefix.trim().toUpperCase()}_BASE_URL_${normalizeEnvironment(environment).toUpperCase().replaceAll("-", "_")}`;
  const value = (env[key] ?? env[legacyKey])?.trim();
  if (!value)
    throw new Error(
      `Missing ${key} (or ${legacyKey}). Configure the base URL for environment ${normalizeEnvironment(environment)}.`,
    );

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${key} must be an absolute URL: ${value}`);
  }
  if (!["http:", "https:"].includes(parsed.protocol))
    throw new Error(`${key} must use http or https: ${value}`);
  return value.endsWith("/") ? value : `${value}/`;
}

export type ProjectConfig = {
  projectId: string;
  displayName: string;
  domains: readonly string[];
  environments: readonly string[];
  systemKey?: SystemKey;
  baseUrlEnvPrefix?: string;
};

export function defineProjectConfig<T extends ProjectConfig>(config: T): T {
  if (!config.projectId.trim()) throw new Error("projectId cannot be empty");
  if (!config.environments.length)
    throw new Error(`Project ${config.projectId} must define an environment`);
  if (config.baseUrlEnvPrefix !== undefined)
    baseUrlEnvKey(config.baseUrlEnvPrefix, config.environments[0]);
  if (config.systemKey !== undefined) assertSystemKey(config.systemKey);
  return config;
}
