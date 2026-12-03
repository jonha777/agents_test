import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveBaseUrl } from "@ai-test/config";

type AnyRecord = Record<string, any>;

const args = process.argv.slice(2);
const getArg = (name: string, fallback: string): string => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const environment = getArg(
  "--env",
  process.env.TEST_ENV_NAME ?? "test",
).toLowerCase();
const envPrefix = getArg(
  "--env-prefix",
  process.env.TEST_BASE_URL_ENV_PREFIX ?? "HYY_CATER_API",
);
const configuredBaseUrl = resolveBaseUrl({
  envPrefix,
  environment,
});
const sourceUrl = getArg(
  "--url",
  `${configuredBaseUrl.replace(/\/$/, "")}/v3/api-docs`,
);
const outputDir = getArg("--out-dir", "docs");

const response = await fetch(sourceUrl);
if (!response.ok)
  throw new Error(
    `OpenAPI request failed: ${response.status} ${response.statusText}`,
  );
const document = (await response.json()) as AnyRecord;

const refName = (value: unknown): string => {
  if (typeof value !== "string") return "-";
  return value.startsWith("#/components/schemas/")
    ? value.slice("#/components/schemas/".length)
    : value;
};

const inline = (value: unknown): string =>
  String(value ?? "-")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ")
    .trim() || "-";

const schemaLabel = (schema: AnyRecord | undefined): string => {
  if (!schema) return "-";
  if (schema.$ref) return refName(schema.$ref);
  if (schema.type === "array") return `array<${schemaLabel(schema.items)}>`;
  if (schema.type)
    return schema.format ? `${schema.type}(${schema.format})` : schema.type;
  if (schema.oneOf) return `oneOf(${schema.oneOf.map(schemaLabel).join(", ")})`;
  if (schema.anyOf) return `anyOf(${schema.anyOf.map(schemaLabel).join(", ")})`;
  return "object";
};

const contentSchema = (content: AnyRecord | undefined): string => {
  if (!content) return "-";
  return Object.entries(content)
    .map(([mediaType, media]) => `${mediaType}: ${schemaLabel(media?.schema)}`)
    .join("<br>");
};

const pathEntries = Object.entries(document.paths ?? {});
const operations: AnyRecord[] = [];
for (const [path, pathItem] of pathEntries) {
  const inheritedParameters = Array.isArray(pathItem.parameters)
    ? pathItem.parameters
    : [];
  for (const [method, operation] of Object.entries(pathItem)) {
    if (["parameters", "summary", "description", "servers"].includes(method))
      continue;
    if (!operation || typeof operation !== "object") continue;
    const parameters = [
      ...inheritedParameters,
      ...(Array.isArray(operation.parameters) ? operation.parameters : []),
    ];
    const parameterText =
      parameters.length === 0
        ? "-"
        : parameters
            .map(
              (parameter: AnyRecord) =>
                `${parameter.name ?? "?"} (${parameter.in ?? "?"}${parameter.required ? ", required" : ""})`,
            )
            .join("<br>");
    const responses =
      Object.entries(operation.responses ?? {})
        .map(([status, value]) => `${status}: ${contentSchema(value?.content)}`)
        .join("<br>") || "-";
    operations.push({
      path,
      method: method.toUpperCase(),
      tags:
        Array.isArray(operation.tags) && operation.tags.length
          ? operation.tags
          : ["未分组"],
      summary: operation.summary ?? operation.description ?? "-",
      operationId: operation.operationId ?? "-",
      parameters: parameterText,
      request: contentSchema(operation.requestBody?.content),
      responses,
      security: operation.security ?? document.security ?? [],
    });
  }
}

const lines: string[] = [];
lines.push(
  "# Inspect Cater API Catalog",
  "",
  `Source: ${sourceUrl}`,
  `Generated: ${new Date().toISOString()}`,
  "",
);
lines.push(
  "## Overview",
  "",
  "| Item | Value |",
  "|---|---|",
  `| Title | ${inline(document.info?.title)} |`,
  `| Version | ${inline(document.info?.version)} |`,
  `| Server | ${inline(document.servers?.[0]?.url)} |`,
  `| Paths | ${pathEntries.length} |`,
  `| Operations | ${operations.length} |`,
  `| Tags | ${new Set(operations.flatMap((item) => item.tags)).size} |`,
  `| Schemas | ${Object.keys(document.components?.schemas ?? {}).length} |`,
  "",
);

lines.push(
  "## Security",
  "",
  "| Scheme | Type | Location | Details |",
  "|---|---|---|---|",
);
for (const [name, scheme] of Object.entries(
  document.components?.securitySchemes ?? {},
)) {
  lines.push(
    `| ${inline(name)} | ${inline(scheme.type)} | ${inline(scheme.in ?? "-")} | ${inline(scheme.scheme ?? scheme.bearerFormat ?? "-")} |`,
  );
}
if (!Object.keys(document.components?.securitySchemes ?? {}).length)
  lines.push("| - | - | - | No security scheme declared |\n");

const groups = new Map<string, AnyRecord[]>();
for (const operation of operations) {
  for (const tag of operation.tags)
    groups.set(tag, [...(groups.get(tag) ?? []), operation]);
}
lines.push(
  "## Endpoint Catalog",
  "",
  "Every operation from the OpenAPI document is listed below. Schema names link to the schema catalog entries.",
  "",
);
for (const tag of [...groups.keys()].sort((a, b) =>
  a.localeCompare(b, "zh-CN"),
)) {
  const items = groups.get(tag) ?? [];
  lines.push(
    `### ${tag} (${items.length})`,
    "",
    "| Method | Path | Summary | Operation ID | Parameters | Request body | Responses |",
    "|---|---|---|---|---|---|---|",
  );
  for (const operation of items.sort((a, b) =>
    `${a.path}${a.method}`.localeCompare(`${b.path}${b.method}`),
  )) {
    lines.push(
      `| ${operation.method} | \`${inline(operation.path)}\` | ${inline(operation.summary)} | \`${inline(operation.operationId)}\` | ${inline(operation.parameters)} | ${inline(operation.request)} | ${inline(operation.responses)} |`,
    );
  }
  lines.push("");
}

lines.push(
  "## Schema Catalog",
  "",
  "| Schema | Type | Properties | Required | Enum |",
  "|---|---|---|---|---|",
);
for (const name of Object.keys(document.components?.schemas ?? {}).sort(
  (a, b) => a.localeCompare(b),
)) {
  const schema = document.components.schemas[name] as AnyRecord;
  const properties =
    Object.entries(schema.properties ?? {})
      .map(([property, value]) => `${property}: ${schemaLabel(value)}`)
      .join("<br>") || "-";
  const required = Array.isArray(schema.required)
    ? schema.required.join(", ")
    : "-";
  const enumValues = Array.isArray(schema.enum) ? schema.enum.join(", ") : "-";
  lines.push(
    `| \`${inline(name)}\` | ${inline(schemaLabel(schema))} | ${inline(properties)} | ${inline(required)} | ${inline(enumValues)} |`,
  );
}

await mkdir(outputDir, { recursive: true });
await writeFile(
  join(outputDir, "inspect-cater-openapi.json"),
  `${JSON.stringify(document, null, 2)}\n`,
  "utf8",
);
await writeFile(
  join(outputDir, "inspect-cater-api-catalog.md"),
  `${lines.join("\n")}\n`,
  "utf8",
);
console.log(
  JSON.stringify(
    {
      sourceUrl,
      outputDir,
      paths: pathEntries.length,
      operations: operations.length,
      schemas: Object.keys(document.components?.schemas ?? {}).length,
    },
    null,
    2,
  ),
);
