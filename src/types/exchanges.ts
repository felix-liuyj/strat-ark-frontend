/** 交易所域契约类型，对齐 responses/exchange.py 与 forms/exchange.py。 */

export type ExchangeProvider = "binance" | "bybit" | "okx";
export type ExchangeStatus = "connected" | "disconnected" | "error";
export type ExchangePermissionScope = "read_only" | "read_trade" | "read_trade_withdraw";

export interface ExchangeSecurityCheck {
  key: string;
  label: string;
  passed: boolean;
}

export interface ExchangeAccount {
  id: number;
  name: string;
  provider: ExchangeProvider;
  status: ExchangeStatus;
  permission: ExchangePermissionScope;
  permissionLabel: string;
  apiKeyMask: string;
  ipWhitelist: string;
  isDefault: boolean;
  balanceUsdt: number;
  balanceLabel: string;
  lastSyncedAt: string | null;
  checks: ExchangeSecurityCheck[];
}

export interface ExchangeConnectionTestPayload {
  provider: ExchangeProvider;
  apiKey: string;
  apiSecret: string;
  passphrase?: string | null;
}

export interface ExchangeConnectionTestResult {
  ok: boolean;
  latencyMs: number;
  message: string;
  permissionSafe: boolean;
  account?: ExchangeAccount | null;
}

export interface ExchangeBalance {
  balanceUsdt: number;
  availableUsdt: number;
  syncedAt: string;
  breakdown: Record<string, number>;
}

export interface ExchangePermissionDetail {
  canRead: boolean;
  canTrade: boolean;
  canWithdraw: boolean;
  ipWhitelisted: boolean;
  ipWhitelist: string[];
}

export interface ExchangeCreatePayload {
  name: string;
  provider: ExchangeProvider;
  apiKey: string;
  apiSecret: string;
  passphrase?: string | null;
  ipWhitelist?: string | null;
}

export interface ExchangeUpdatePayload {
  name?: string | null;
  apiKey?: string | null;
  apiSecret?: string | null;
  passphrase?: string | null;
  ipWhitelist?: string | null;
}
