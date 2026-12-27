/** 机器人域契约类型，对齐 responses/bot.py 与 forms/bot.py。 */

export type BotTradeMode = "futures" | "spot";
export type BotRunMode = "dry_run" | "live";
export type BotStatus = "running" | "stopped" | "unknown";

export interface BotAction {
  confirmedLive?: boolean;
  totpCode?: string;
  enabled?: boolean;
}

export interface BotListItem {
  id: number;
  name: string;
  subtitle: string;
  tradeMode: BotTradeMode;
  runMode: BotRunMode;
  runModeLabel: string;
  status: BotStatus;
  strategyName: string;
  exchangeName: string;
  todayPnlPct: number | null;
  todayPnlLabel: string;
  pnlPositive: boolean;
  positions: number | null;
  pairs: string[];
}

export interface BotDetail extends BotListItem {
  exchangeAccountId: number;
  strategyId: number;
  stakeCurrency: string;
  stakeAmount: number;
  maxOpenTrades: number;
  timeframe: string;
  stoploss: string;
  trailingStop: string;
  dailyLossLimit: string;
  maxDrawdownLimit: string;
  maxPosition: string;
  maxLeverage: string;
  riskConfig: Record<string, boolean>;
  telegramNotify: boolean;
  autoStopOnError: boolean;
  aiSignalFilter: boolean;
  liveEnabled: boolean;
  containerRef: string | null;
}

export interface BotLifecycle {
  id: number;
  status: BotStatus;
  runtimeStatus: string;
  containerRef: string | null;
  message: string;
}

export interface BotLiveEnable {
  id: number;
  liveEnabled: boolean;
  runMode: BotRunMode;
  message: string;
}

export interface BotTrade {
  pair: string;
  side: string;
  openPrice: number;
  closePrice: number;
  amount: number;
  pnlAmount: number;
  pnlPct: number;
  openedAt: string;
  closedAt: string;
  duration: string;
}

export interface BotPosition {
  pair: string;
  side: string;
  openPrice: number;
  currentPrice: number;
  amount: number;
  valueUsdt: number;
  unrealizedPnlAmount: number;
  unrealizedPnlPct: number;
  stopLossPrice: number;
}

export interface BotLogEntry {
  timestamp: string;
  level: string;
  message: string;
}

export interface BotSignalAlignment {
  aiRecommendation: string;
  aiConfidence: number;
  strategySignal: string;
  botDirection: string;
  aligned: boolean;
  riskLevel: string;
  suggestedAction: string;
}

export interface BotAiSummary {
  reportId: number;
  generatedAt: string;
  trend: string;
  headline: string;
  narrative: string;
  alignment: BotSignalAlignment;
}

export interface BotRiskRow {
  label: string;
  valuePct: number;
  valueLabel: string;
  safe: boolean;
}

export interface BotRiskStatus {
  overall: string;
  rows: BotRiskRow[];
}

export interface BotCreatePayload {
  name: string;
  exchangeAccountId: number;
  strategyId: number;
  tradeMode?: BotTradeMode;
  runMode?: BotRunMode;
  pairs: string[];
  stakeCurrency?: string;
  stakeAmount?: number;
  maxOpenTrades?: number;
  timeframe?: string;
  stoploss?: string;
  trailingStop?: string;
  dailyLossLimit?: string;
  maxDrawdownLimit?: string;
  maxPosition?: string;
  maxLeverage?: string;
  riskConfig?: Record<string, boolean> | null;
  acknowledged: boolean;
}

export interface BotUpdatePayload {
  stakeAmount?: number | null;
  maxOpenTrades?: number | null;
  stoploss?: string | null;
  trailingStop?: string | null;
  timeframe?: string | null;
  tradeMode?: BotTradeMode | null;
}

export interface BotSettingsPayload {
  telegramNotify?: boolean | null;
  autoStopOnError?: boolean | null;
  aiSignalFilter?: boolean | null;
}
