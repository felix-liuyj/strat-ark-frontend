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

/* ---------------- Pods ---------------- */
export interface PodRow {
  name: string;
  node: string;
  status: { label: string; color: string };
  cpu: string;
  mem: string;
  restarts: string;
  restartWarn?: boolean;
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
  podsTitle: string;
  pods: PodRow[];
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
  /** 该行带副本步进器时的初始值（扩缩容行）。 */
  stepper?: number;
}

/* =========================================================================
   FREQTRADE
   ========================================================================= */
export const FREQTRADE_MONITOR: MonitorData = {
  metrics: [
    { k: "engine.mManagedBots", value: { kind: "count", value: 12 }, detail: { posText: "engine.mBotsRunning", text: "engine.mBotsStopped" } },
    { k: "engine.mRestPerMin", value: { kind: "count", value: 1240, comma: true }, detail: { text: "engine.mP95" } },
    { k: "engine.mSchedQueue", value: { kind: "count", value: 3 }, detail: { text: "engine.mBacktestSync" } },
    { k: "engine.mErrorRate", value: { kind: "static", text: "0.02%", pos: true }, detail: { text: "engine.mLast1hHealthy" } },
  ],
  podsTitle: "engine.podsTitle3",
  pods: [
    { name: "freqtrade-orch-7c9d-abc12", node: "node-sg-1", status: { label: "engine.status.running", color: "var(--success)" }, cpu: "0.42", mem: "612Mi", restarts: "0", uptime: "6d 4h" },
    { name: "freqtrade-orch-7c9d-de345", node: "node-sg-2", status: { label: "engine.status.running", color: "var(--success)" }, cpu: "0.38", mem: "588Mi", restarts: "0", uptime: "6d 4h" },
    { name: "freqtrade-orch-7c9d-fg678", node: "node-sg-3", status: { label: "engine.status.running", color: "var(--success)" }, cpu: "0.51", mem: "634Mi", restarts: "1", restartWarn: true, uptime: "2d 1h" },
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
      { icon: "btc", name: "BTC Trend Bot", sub: "ft-bot-btc-01 · node-sg-1", badge: { variant: "run", label: "engine.status.running" } },
      { icon: "eth", symStyle: { background: "rgba(94,234,212,.12)", color: "var(--brand)" }, name: "ETH Mean Rev", sub: "ft-bot-eth-02 · node-sg-2", badge: { variant: "dry", label: "engine.status.dryRun" } },
      { icon: "sol", symStyle: { background: "rgba(148,163,184,.1)", color: "var(--text-dim)" }, name: "SOL Breakout", sub: "ft-bot-sol-03 · node-sg-3", badge: { variant: "neutral", label: "engine.status.stopped", dot: false }, dim: true },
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
  { title: "engine.opScaleTitle", desc: "engine.opScaleFtDesc", buttonLabel: "engine.opApply", opMsg: "engine.opScaleMsg", stepper: 3 },
  { title: "engine.opRestartTitle", desc: "engine.opRestartFtDesc", buttonLabel: "engine.opRestart", opMsg: "engine.opRestartMsg" },
  { title: "engine.opReloadTitle", desc: "engine.opReloadDesc", buttonLabel: "engine.opReload", opMsg: "engine.opReloadMsg" },
  { title: "engine.opDrainTitle", desc: "engine.opDrainDesc", buttonLabel: "engine.opDrain", opMsg: "engine.opDrainMsg" },
  { title: "engine.opClearTitle", desc: "engine.opClearFtDesc", buttonLabel: "engine.opClear", opMsg: "engine.opClearMsg" },
  { title: "engine.opRedeployTitle", desc: "engine.opRedeployDesc", buttonLabel: "engine.opRebuild", opMsg: "engine.opRedeployMsg" },
];

export const FREQTRADE_DANGER: OperationRow[] = [
  { title: "engine.opEstopTitle", desc: "engine.opEstopFtDesc", buttonLabel: "engine.estopBtn", opMsg: "engine.opEstopMsg", danger: true },
  { title: "engine.opTearDownTitle", desc: "engine.opTearDownFtDesc", buttonLabel: "engine.opTearDown", opMsg: "engine.opTearDownMsg", danger: true },
];

/* =========================================================================
   TRADINGAGENTS
   ========================================================================= */
export const TRADINGAGENTS_MONITOR: MonitorData = {
  metrics: [
    { k: "engine.mActiveAgents", value: { kind: "count", value: 8 }, detail: { text: "engine.mAllOnline" } },
    { k: "engine.mAnalysisQueue", value: { kind: "count", value: 6 }, detail: { text: "engine.mHpaTriggered" } },
    { k: "engine.mTokensPerMin", value: { kind: "count", value: 24.8, dec: 1, suffix: "K" }, detail: { text: "engine.mTokensMonth" } },
    { k: "engine.mAvgAnalysis", value: { kind: "static", text: "9.2", unit: "s" }, detail: { text: "engine.mP95_14_6" } },
  ],
  podsTitle: "engine.podsTitle4",
  pods: [
    { name: "tradingagents-wk-5f2a-aa01", node: "node-sg-2", status: { label: "engine.status.running", color: "var(--success)" }, cpu: "1.12", mem: "1.8Gi", restarts: "0", uptime: "3d 2h" },
    { name: "tradingagents-wk-5f2a-bb02", node: "node-sg-4", status: { label: "engine.status.running", color: "var(--success)" }, cpu: "0.98", mem: "1.6Gi", restarts: "0", uptime: "3d 2h" },
    { name: "tradingagents-wk-5f2a-cc03", node: "node-sg-1", status: { label: "engine.status.running", color: "var(--success)" }, cpu: "1.04", mem: "1.7Gi", restarts: "0", uptime: "11h" },
    { name: "tradingagents-wk-5f2a-dd04", node: "node-sg-3", status: { label: "engine.status.scaling", color: "var(--warn)" }, cpu: "0.61", mem: "1.1Gi", restarts: "0", uptime: "2m" },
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
    { time: "10:41:05", level: "ok", msg: "[worker-cc03] analysis complete BTC/USDT 1h · conf=0.72 · 9.4s" },
    { time: "10:40:51", level: "info", msg: "[gateway] anthropic claude-sonnet · 18,420 tokens · 200 OK" },
    { time: "10:40:12", level: "warn", msg: "[hpa] queue depth 22 > 20 · scaling 3 -> 4 replicas" },
    { time: "10:39:48", level: "info", msg: "[orchestrator] dispatch market-analysis ETH/USDT to worker-aa01" },
    { time: "10:38:30", level: "dbg", msg: "[risk-agent] signal review SOL/USDT · risk_level=high · block" },
    { time: "10:35:02", level: "info", msg: "[worker-bb02] backtest review bt_7741 · 3 agents · 11.2s" },
    { time: "10:31:19", level: "ok", msg: "[worker-aa01] report agent_rpt_5521 persisted · pgvector" },
    { time: "10:24:55", level: "info", msg: "[gateway] usage 4.8M / 10M tokens this month (48%)" },
  ],
};

export const TRADINGAGENTS_OPERATIONS: OperationRow[] = [
  { title: "engine.opScaleTitle", desc: "engine.opScaleTaDesc", buttonLabel: "engine.opApply", opMsg: "engine.opScaleMsg", stepper: 4 },
  { title: "engine.opRestartTitle", desc: "engine.opRestartTaDesc", buttonLabel: "engine.opRestart", opMsg: "engine.opRestartMsg" },
  { title: "engine.opClearAnalysisTitle", desc: "engine.opClearTaDesc", buttonLabel: "engine.opClear", opMsg: "engine.opClearMsg" },
  { title: "engine.opReconnectTitle", desc: "engine.opReconnectDesc", buttonLabel: "engine.opReconnect", opMsg: "engine.opReconnectMsg" },
  { title: "engine.opReloadPromptsTitle", desc: "engine.opReloadPromptsDesc", buttonLabel: "engine.opReload", opMsg: "engine.opReloadPromptsMsg" },
  { title: "engine.opDrainTitle", desc: "engine.opDrainDesc", buttonLabel: "engine.opDrain", opMsg: "engine.opDrainMsg" },
];

export const TRADINGAGENTS_DANGER: OperationRow[] = [
  { title: "engine.opEstopTitle", desc: "engine.opEstopTaDesc", buttonLabel: "engine.estopBtn", opMsg: "engine.opEstopMsg", danger: true },
  { title: "engine.opTearDownTitle", desc: "engine.opTearDownTaDesc", buttonLabel: "engine.opTearDown", opMsg: "engine.opTearDownMsg", danger: true },
];
