export type AppTarget = {
  accessibilityId?: string;
  text?: string;
  resourceId?: string;
};

export interface AppExecutor {
  launch(): Promise<void>;
  tap(target: AppTarget): Promise<void>;
  input(target: AppTarget, value: string): Promise<void>;
  uploadPhoto(path: string): Promise<void>;
  screenshot(name: string): Promise<string>;
}

export class MockAppExecutor implements AppExecutor {
  async launch(): Promise<void> {}
  async tap(_target: AppTarget): Promise<void> {}
  async input(_target: AppTarget, _value: string): Promise<void> {}
  async uploadPhoto(_path: string): Promise<void> {}
  async screenshot(name: string): Promise<string> {
    return `mock-app://screenshot/${name}`;
  }
}
