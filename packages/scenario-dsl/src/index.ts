import { z } from "zod";
import { parse as parseYaml } from "yaml";

export const sourceRefSchema = z
  .object({
    sourceId: z.string(),
    sourceVersion: z.string(),
    location: z.string(),
    contentHash: z.string(),
  })
  .strict();

const stepSchema = z
  .object({
    actor: z.string().optional(),
    executor: z.enum(["api", "web", "app", "performance"]),
    action: z.string().min(1),
    input: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

const assertionSchema = z
  .object({
    type: z.string().min(1),
    expression: z.string().min(1),
  })
  .strict();

export const scenarioSchema = z
  .object({
    schemaVersion: z.string().min(1),
    correlationId: z.string().min(1),
    systemKey: z.string().regex(/^[a-z][a-z0-9-]*$/),
    name: z.string(),
    domain: z.string(),
    risk: z.enum(["low", "medium", "high"]),
    roles: z.array(z.string()).default([]),
    preconditions: z.array(z.string()).default([]),
    fixtures: z.array(z.record(z.string(), z.unknown())).default([]),
    steps: z.array(stepSchema).min(1),
    assertions: z.array(assertionSchema).default([]),
    evidence: z.array(z.string()).default([]),
    sourceRefs: z.array(sourceRefSchema).default([]),
    knowledgeVersion: z.string().optional(),
  })
  .strict();

export type Scenario = z.infer<typeof scenarioSchema>;

export function parseScenario(source: string): Scenario {
  return scenarioSchema.parse(parseYaml(source));
}
