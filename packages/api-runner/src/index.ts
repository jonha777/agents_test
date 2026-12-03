export type ApiRequest = {
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
};

export type ApiResponse = {
  status: number;
  headers: Record<string, string>;
  body: unknown;
  evidenceRefs: string[];
};

export interface ApiExecutor {
  request(request: ApiRequest): Promise<ApiResponse>;
}

export type FetchApiExecutorOptions = {
  baseUrl: string;
  defaultHeaders?: Record<string, string>;
  timeoutMs?: number;
};

export class FetchApiExecutor implements ApiExecutor {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly timeoutMs: number;

  constructor(options: FetchApiExecutorOptions) {
    this.baseUrl = options.baseUrl;
    this.defaultHeaders = options.defaultHeaders ?? {};
    this.timeoutMs = options.timeoutMs ?? 10_000;
  }

  async request(request: ApiRequest): Promise<ApiResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(new URL(request.url, this.baseUrl), {
        method: request.method,
        headers: { ...this.defaultHeaders, ...request.headers },
        body:
          request.body === undefined ? undefined : JSON.stringify(request.body),
        signal: controller.signal,
      });
      const text = await response.text();
      let body: unknown = text;
      if (text) {
        try {
          body = JSON.parse(text) as unknown;
        } catch {
          // Preserve non-JSON response bodies as text.
        }
      }
      return {
        status: response.status,
        headers: Object.fromEntries(response.headers.entries()),
        body,
        evidenceRefs: [],
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export class StubApiExecutor implements ApiExecutor {
  async request(request: ApiRequest): Promise<ApiResponse> {
    return {
      status: 200,
      headers: {},
      body: { ok: true, request },
      evidenceRefs: [],
    };
  }
}
