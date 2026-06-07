export interface LlmConnectionTestPayload {
  apiKey?: string;
  endpoint: string;
  model: string;
  provider: string;
}

export interface LlmConnectionTestResult {
  latencyMs: number;
  message: string;
  model: string;
  ok: boolean;
  provider: string;
}
