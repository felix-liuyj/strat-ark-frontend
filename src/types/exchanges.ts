export type ExchangeProvider = "binance" | "bybit" | "okx";

export interface ExchangeConnectionTestPayload {
  apiKey: string;
  apiSecret: string;
  provider: ExchangeProvider;
}

export interface ExchangeConnectionTestResult {
  latencyMs: number;
  message: string;
  ok: boolean;
  permissionSafe: boolean;
}
