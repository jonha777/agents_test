export type WebTarget = {
  testId?: string;
  role?: string;
  name?: string;
  text?: string;
};

export interface WebExecutor {
  open(url: string): Promise<void>;
  click(target: WebTarget): Promise<void>;
  fill(target: WebTarget, value: string): Promise<void>;
  screenshot(name: string): Promise<string>;
}

export class StubWebExecutor implements WebExecutor {
  async open(_url: string): Promise<void> {}
  async click(_target: WebTarget): Promise<void> {}
  async fill(_target: WebTarget, _value: string): Promise<void> {}
  async screenshot(name: string): Promise<string> {
    return `stub://screenshot/${name}`;
  }
}
