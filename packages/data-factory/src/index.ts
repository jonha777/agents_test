export type FixtureContext = {
  runId: string;
  entities: Record<string, string>;
  cleanupToken: string;
};

export interface FixtureFactory {
  create(runId: string, template: string): Promise<FixtureContext>;
  cleanup(runId: string): Promise<void>;
}

export class InMemoryFixtureFactory implements FixtureFactory {
  private readonly runs = new Map<string, FixtureContext>();

  async create(runId: string, template: string): Promise<FixtureContext> {
    const context = {
      runId,
      entities: { template, taskId: `task-${runId}` },
      cleanupToken: `cleanup-${runId}`,
    };
    this.runs.set(runId, context);
    return context;
  }

  async cleanup(runId: string): Promise<void> {
    this.runs.delete(runId);
  }
}
