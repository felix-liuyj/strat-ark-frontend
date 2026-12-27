export interface DashboardTopbar {
  mode: "dry" | "live" | "mixed" | "idle";
  todayPnlLabel: string;
  todayPnlPct: number | null;
  totalEquity: number;
  totalEquityLabel: string;
  unreadNotifications: number;
}

export interface DashboardRiskLimit {
  currentLabel: string;
  key: string;
  labelKey: string;
  limitLabel: string;
  safe: boolean;
}

export interface DashboardRiskStatus {
  headlineKey: string;
  limits: DashboardRiskLimit[];
  status: string;
  statusKey: string;
}

export interface DashboardMetric {
  changeLabel: string;
  key: string;
  labelKey: string;
  sparkline: number[];
  tone: string;
  value: number;
  valueLabel: string;
}

export interface DashboardAiSummary {
  bias: string;
  confidencePct: number;
  focusSymbols: string[];
  summary: string;
  updatedLabel: string;
}

export interface DashboardBot {
  icon: string;
  id: string;
  name: string;
  pnlLabel: string;
  positionsCount: number | null;
  status: string;
  subtitle: string;
}

export interface DashboardSignal {
  confidenceLabel: string;
  direction: string;
  id: string;
  riskLevelKey: string;
  source: string;
  status: string;
  symbol: string;
  time: string;
}

export interface DashboardPosition {
  runMode: "live" | "dry_run";
  botName: string;
  direction: string;
  entryPriceLabel: string;
  markPriceLabel: string;
  pnlLabel: string;
  sizeLabel: string;
  symbol: string;
  valueLabel: string;
}

export interface DashboardOverview {
  equityHistory: [number, number][];
  tradingUnavailable: boolean;
  aiSummary: DashboardAiSummary;
  bots: DashboardBot[];
  metrics: DashboardMetric[];
  positions: DashboardPosition[];
  risk: DashboardRiskStatus;
  signals: DashboardSignal[];
  topbar: DashboardTopbar;
}
