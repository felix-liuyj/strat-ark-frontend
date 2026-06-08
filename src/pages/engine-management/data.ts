/* =========================================================================
   Engine Management · 数据模型（1:1 转写自设计稿 Engine Management.html）
   ========================================================================= */
import type { BadgeVariant } from "@/components/Badge";

export type EngineKey = "freqtrade" | "tradingagents";
export type BotIconName = "btc" | "eth" | "sol";
export type AgentIconName = "market" | "technical" | "sentiment" | "bull" | "bear" | "trader" | "risk" | "portfolio";

/* ---------------- Metric ---------------- */
export type MetricValue =
  | { kind: "count"; value: number; dec?: number; comma?: boolean; suffix?: string }
  | { kind: "static"; text: string; pos?: boolean; unit?: string };

export interface MetricCardData {
  k: string;
  value: MetricValue;
  detail: { posText?: string; text: string };
}

/* ---------------- Service components ---------------- */
export interface ServiceComponentRow {
  name: string;
  endpoint: string;
  status: { label: string; color: string };
  latency: string;
  version: string;
  lastCheck: string;
  uptime: string;
}

/* ---------------- Resources & dependencies ---------------- */
export interface ResourceRow {
  label: string;
  width: string;
  color: string;
  value: string;
}

export type DepIcon = { kind: "db" } | { kind: "gateway" } | { kind: "feed" } | { kind: "exchange" } | { kind: "vector" };

export interface DepRow {
  icon: DepIcon;
  name: string;
  meta?: string;
  badge: { variant: BadgeVariant; label: string };
}

/* ---------------- Roster ---------------- */
export interface BotRow {
  icon: BotIconName;
  symStyle?: { background: string; color: string };
  name: string;
  sub: string;
  badge: { variant: BadgeVariant; label: string; dot?: boolean };
  dim?: boolean;
}

export interface AgentRow {
  icon: AgentIconName;
  style?: { background: string; color: string };
  name: string;
  role: string;
}

export type Roster =
  | { kind: "bots"; title: string; linkTo: string; items: BotRow[] }
  | { kind: "agents"; title: string; badgeLabel: string; items: AgentRow[] };

/* ---------------- Logs ---------------- */
export type LogLevel = "info" | "ok" | "warn" | "err" | "dbg";
export interface LogLine {
  time: string;
  level: LogLevel;
  msg: string;
}

/* ---------------- Monitor ---------------- */
export interface MonitorData {
  metrics: MetricCardData[];
  componentsTitle: string;
  components: ServiceComponentRow[];
  resources: ResourceRow[];
  deps: DepRow[];
  roster: Roster;
  logs: LogLine[];
}

/* ---------------- Operations (advanced) ---------------- */
export interface OperationRow {
  title: string;
  desc: string;
  buttonLabel: string;
  /** data-op 文案去掉勾选/警示前缀后的提示语。 */
  opMsg: string;
  danger?: boolean;
}

/* =========================================================================
   FREQTRADE
   ========================================================================= */
export const FREQTRADE_MONITOR: MonitorData = {
  metrics: [
    { k: "engine.mManagedBots", value: { kind: "count", value: 12 }, detail: { posText: "engine.mBotsRunning", text: "engine.mBotsStopped" } },
    { k: "engine.mRestPerMin", value: { kind: "count", value: 1240, comma: true }, detail: { text: "engine.mP95" } },
    { k: "engine.mServiceQueue", value: { kind: "count", value: 3 }, detail: { text: "engine.mBacktestSync" } },
    { k: "engine.mErrorRate", value: { kind: "static", text: "0.02%", pos: true }, detail: { text: "engine.mLast1hHealthy" } },
  ],
  componentsTitle: "engine.componentsTitleFreqtrade",
  components: [
    { name: "freqtrade-controller", endpoint: "engines.internal/freqtrade", status: { label: "engine.status.running", color: "var(--success)" }, latency: "84ms", version: "2026.4.2", lastCheck: "10:41:08", uptime: "6d 4h" },
    { name: "bot-session-service", endpoint: "engines.internal/freqtrade/bots", status: { label: "engine.status.running", color: "var(--success)" }, latency: "71ms", version: "2026.4.2", lastCheck: "10:41:06", uptime: "6d 4h" },
    { name: "backtest-worker", endpoint: "engines.internal/freqtrade/backtest", status: { label: "engine.status.running", color: "var(--success)" }, latency: "96ms", version: "2026.4.2", lastCheck: "10:40:58", uptime: "2d 1h" },
  ],
  resources: [
    { label: "engine.resCpu", width: "44%", color: "var(--brand)", value: "1.31 / 3.0" },
    { label: "engine.resMemory", width: "40%", color: "var(--blue)", value: "1.8 / 4.5Gi" },
    { label: "engine.resNetIO", width: "28%", color: "var(--blue-soft)", value: "3.2 MB/s" },
  ],
  deps: [
    { icon: { kind: "db" }, name: "engine.depRedisQueue", badge: { variant: "run", label: "engine.status.healthy" } },
    { icon: { kind: "db" }, name: "engine.depPostgresql", badge: { variant: "run", label: "engine.status.healthy" } },
    { icon: { kind: "exchange" }, name: "engine.depBinanceApi", meta: "12ms", badge: { variant: "run", label: "engine.status.healthy" } },
    { icon: { kind: "exchange" }, name: "engine.depBybitApi", meta: "220ms", badge: { variant: "warn", label: "engine.status.degraded" } },
  ],
  roster: {
    kind: "bots",
    title: "engine.rosterBots",
    linkTo: "/bots",
    items: [
      { icon: "btc", name: "BTC Trend Bot", sub: "engine.botSubBtc", badge: { variant: "run", label: "engine.status.running" } },
      { icon: "eth", symStyle: { background: "rgba(94,234,212,.12)", color: "var(--brand)" }, name: "ETH Mean Rev", sub: "engine.botSubEth", badge: { variant: "dry", label: "engine.status.dryRun" } },
      { icon: "sol", symStyle: { background: "rgba(148,163,184,.1)", color: "var(--text-dim)" }, name: "SOL Breakout", sub: "engine.botSubSol", badge: { variant: "neutral", label: "engine.status.stopped", dot: false }, dim: true },
    ],
  },
  logs: [
    { time: "10:41:02", level: "ok", msg: "[orchestrator] heartbeat ok · 9 bots running · queue=3" },
    { time: "10:40:18", level: "info", msg: "[ft-bot-eth-02] entry signal ETH/USDT long · size=3.1 · mode=dry_run" },
    { time: "10:38:55", level: "warn", msg: "[risk] order blocked ETH/USDT · max_position_size 5.1% > 5%" },
    { time: "10:35:40", level: "info", msg: "[exchange] Bybit REST latency 220ms · marking degraded" },
    { time: "10:30:14", level: "ok", msg: "[orchestrator] bot started ft-bot-eth-02 · strategy=RSI-BB v3" },
    { time: "10:22:09", level: "dbg", msg: "[scheduler] backtest task bt_7741 dequeued · pair=BTC/USDT" },
    { time: "10:18:33", level: "info", msg: "[ft-bot-btc-01] trade closed BTC/USDT · pnl=+$214 (+1.8%)" },
    { time: "09:54:01", level: "ok", msg: "[orchestrator] config reloaded · stoploss pending approval" },
  ],
};

export const FREQTRADE_OPERATIONS: OperationRow[] = [
  { title: "engine.opReconnectServiceTitle", desc: "engine.opReconnectFreqtradeDesc", buttonLabel: "engine.opReconnect", opMsg: "engine.opReconnectServiceMsg" },
  { title: "engine.opRestartServiceTitle", desc: "engine.opRestartFtDesc", buttonLabel: "engine.opRestart", opMsg: "engine.opRestartServiceMsg" },
  { title: "engine.opReloadTitle", desc: "engine.opReloadDesc", buttonLabel: "engine.opReload", opMsg: "engine.opReloadMsg" },
  { title: "engine.opClearTitle", desc: "engine.opClearFtDesc", buttonLabel: "engine.opClear", opMsg: "engine.opClearMsg" },
  { title: "engine.opRotateTokenTitle", desc: "engine.opRotateFreqtradeDesc", buttonLabel: "engine.opRotateToken", opMsg: "engine.opRotateTokenMsg" },
  { title: "engine.opSyncConfigTitle", desc: "engine.opSyncFreqtradeDesc", buttonLabel: "engine.opSyncConfig", opMsg: "engine.opSyncConfigMsg" },
];

export const FREQTRADE_DANGER: OperationRow[] = [
  { title: "engine.opEstopTitle", desc: "engine.opEstopFtDesc", buttonLabel: "engine.estopBtn", opMsg: "engine.opEstopMsg", danger: true },
  { title: "engine.opDisableConnectionTitle", desc: "engine.opDisableFreqtradeDesc", buttonLabel: "engine.opDisableConnection", opMsg: "engine.opDisableConnectionMsg", danger: true },
];

/* =========================================================================
   TRADINGAGENTS
   ========================================================================= */
export const TRADINGAGENTS_MONITOR: MonitorData = {
  metrics: [
    { k: "engine.mActiveAgents", value: { kind: "count", value: 8 }, detail: { text: "engine.mAllOnline" } },
    { k: "engine.mAnalysisQueue", value: { kind: "count", value: 6 }, detail: { text: "engine.mQueueThreshold" } },
    { k: "engine.mTokensPerMin", value: { kind: "count", value: 24.8, dec: 1, suffix: "K" }, detail: { text: "engine.mTokensMonth" } },
    { k: "engine.mAvgAnalysis", value: { kind: "static", text: "9.2", unit: "s" }, detail: { text: "engine.mP95_14_6" } },
  ],
  componentsTitle: "engine.componentsTitleTradingAgents",
  components: [
    { name: "analysis-api", endpoint: "engines.internal/tradingagents", status: { label: "engine.status.running", color: "var(--success)" }, latency: "142ms", version: "2026.4.0", lastCheck: "10:41:08", uptime: "3d 2h" },
    { name: "model-gateway-bridge", endpoint: "gateway.internal/llm", status: { label: "engine.status.running", color: "var(--success)" }, latency: "188ms", version: "2026.4.0", lastCheck: "10:41:05", uptime: "3d 2h" },
    { name: "market-feed-client", endpoint: "market-feed.internal/ws", status: { label: "engine.status.running", color: "var(--success)" }, latency: "46ms", version: "2026.4.0", lastCheck: "10:40:59", uptime: "11h" },
    { name: "analysis-queue-worker", endpoint: "redis.internal/agents", status: { label: "engine.status.syncing", color: "var(--warn)" }, latency: "210ms", version: "2026.4.0", lastCheck: "10:40:52", uptime: "2m" },
  ],
  resources: [
    { label: "engine.resCpu", width: "62%", color: "var(--brand)", value: "3.75 / 6.0" },
    { label: "engine.resMemory", width: "55%", color: "var(--blue)", value: "6.2 / 12Gi" },
    { label: "engine.resGatewayQps", width: "34%", color: "var(--blue-soft)", value: "3.4 req/s" },
  ],
  deps: [
    { icon: { kind: "gateway" }, name: "engine.depModelGateway", meta: "Anthropic", badge: { variant: "run", label: "engine.status.healthy" } },
    { icon: { kind: "db" }, name: "engine.depRedisQueue", badge: { variant: "run", label: "engine.status.healthy" } },
    { icon: { kind: "feed" }, name: "engine.depMarketDataFeed", meta: "engine.depDelay2s", badge: { variant: "run", label: "engine.status.healthy" } },
    { icon: { kind: "vector" }, name: "engine.depVectorStore", meta: "pgvector", badge: { variant: "run", label: "engine.status.healthy" } },
  ],
  roster: {
    kind: "agents",
    title: "engine.rosterAgents",
    badgeLabel: "engine.roster8Online",
    items: [
      { icon: "market", name: "engine.agentNameMarket", role: "engine.agentMarket" },
      { icon: "technical", name: "engine.agentNameTechnical", role: "engine.agentTechnical" },
      { icon: "sentiment", name: "engine.agentNameSentiment", role: "engine.agentSentiment" },
      { icon: "bull", style: { background: "rgba(34,197,94,.12)", color: "var(--success)" }, name: "engine.agentNameBull", role: "engine.agentBull" },
      { icon: "bear", style: { background: "rgba(239,68,68,.12)", color: "#FCA5A5" }, name: "engine.agentNameBear", role: "engine.agentBear" },
      { icon: "trader", style: { background: "rgba(59,130,246,.12)", color: "var(--blue-soft)" }, name: "engine.agentNameTrader", role: "engine.agentTrader" },
      { icon: "risk", style: { background: "rgba(245,158,11,.12)", color: "var(--warn)" }, name: "engine.agentNameRisk", role: "engine.agentRisk" },
      { icon: "portfolio", name: "engine.agentNamePortfolio", role: "engine.agentPortfolio" },
    ],
  },
  logs: [
    { time: "10:41:05", level: "ok", msg: "[api-cc03] analysis complete BTC/USDT 1h · conf=0.72 · 9.4s" },
    { time: "10:40:51", level: "info", msg: "[gateway] anthropic claude-sonnet · 18,420 tokens · 200 OK" },
    { time: "10:40:12", level: "warn", msg: "[queue] depth 22 > 20 · throttling new analysis requests" },
    { time: "10:39:48", level: "info", msg: "[api] dispatch market-analysis ETH/USDT to api-aa01" },
    { time: "10:38:30", level: "dbg", msg: "[risk-agent] signal review SOL/USDT · risk_level=high · block" },
    { time: "10:35:02", level: "info", msg: "[api-bb02] backtest review bt_7741 · 3 agents · 11.2s" },
    { time: "10:31:19", level: "ok", msg: "[api-aa01] report agent_rpt_5521 persisted · pgvector" },
    { time: "10:24:55", level: "info", msg: "[gateway] usage 4.8M / 10M tokens this month (48%)" },
  ],
};

export const TRADINGAGENTS_OPERATIONS: OperationRow[] = [
  { title: "engine.opReconnectServiceTitle", desc: "engine.opReconnectTradingAgentsDesc", buttonLabel: "engine.opReconnect", opMsg: "engine.opReconnectServiceMsg" },
  { title: "engine.opRestartServiceTitle", desc: "engine.opRestartTaDesc", buttonLabel: "engine.opRestart", opMsg: "engine.opRestartServiceMsg" },
  { title: "engine.opClearAnalysisTitle", desc: "engine.opClearTaDesc", buttonLabel: "engine.opClear", opMsg: "engine.opClearMsg" },
  { title: "engine.opReconnectTitle", desc: "engine.opReconnectDesc", buttonLabel: "engine.opReconnect", opMsg: "engine.opReconnectMsg" },
  { title: "engine.opReloadPromptsTitle", desc: "engine.opReloadPromptsDesc", buttonLabel: "engine.opReload", opMsg: "engine.opReloadPromptsMsg" },
  { title: "engine.opSyncConfigTitle", desc: "engine.opSyncTradingAgentsDesc", buttonLabel: "engine.opSyncConfig", opMsg: "engine.opSyncConfigMsg" },
];

export const TRADINGAGENTS_DANGER: OperationRow[] = [
  { title: "engine.opEstopTitle", desc: "engine.opEstopTaDesc", buttonLabel: "engine.estopBtn", opMsg: "engine.opEstopMsg", danger: true },
  { title: "engine.opDisableConnectionTitle", desc: "engine.opDisableTradingAgentsDesc", buttonLabel: "engine.opDisableConnection", opMsg: "engine.opDisableConnectionMsg", danger: true },
];
