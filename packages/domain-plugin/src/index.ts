import { z } from "zod";

export const domainPluginSchema = z
  .object({
    pluginVersion: z.string().min(1),
    contractVersion: z.string().min(1),
    systemKey: z.string().regex(/^[a-z][a-z0-9-]*$/),
    domainId: z.string().regex(/^[a-z0-9-]+$/),
    displayName: z.string().min(1),
    knowledgeSpace: z.string().min(1),
    scenarioRegistry: z.string().min(1),
    fixtureFactory: z.string().min(1),
    assertionRegistry: z.string().min(1),
    apiContracts: z.array(z.string()).default([]),
    performanceScenarios: z.array(z.string()).default([]),
  })
  .strict();

export type BusinessDomainPlugin = z.infer<typeof domainPluginSchema>;

const registry = new Map<string, BusinessDomainPlugin>();

export function registerDomain(plugin: BusinessDomainPlugin): void {
  const parsed = domainPluginSchema.parse(plugin);
  if (registry.has(parsed.domainId))
    throw new Error(`Domain already registered: ${parsed.domainId}`);
  registry.set(parsed.domainId, parsed);
}

export function listDomains(): BusinessDomainPlugin[] {
  return [...registry.values()];
}

export function getDomain(domainId: string): BusinessDomainPlugin {
  const domain = registry.get(domainId);
  if (!domain) throw new Error(`Unknown domain: ${domainId}`);
  return domain;
}
