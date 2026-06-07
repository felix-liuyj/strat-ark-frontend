/* =========================================================================
   Engine Management · 数据模型（1:1 转写自设计稿 Engine Management.html）
   ========================================================================= */
import type { BadgeVariant } from "@/components/Badge";

export type EngineKey = "freqtrade" | "tradingagents";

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

export type DepIcon = { kind: "db" } | { kind: "gateway" } | { kind: "feed" } | { kind: "text"; text: string };

export interface DepRow {
  icon: DepIcon;
  name: string;
  meta?: string;
  badge: { variant: BadgeVariant; label: string };
}

/* ---------------- Roster ---------------- */
export interface BotRow {
  sym: string;
  symStyle?: { background: string; color: string };
  name: string;
  sub: string;
  badge: { variant: BadgeVariant; label: string; dot?: boolean };
  dim?: boolean;
}

export interface AgentRow {
  letter: string;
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
    { k: "托管 Bots · Containers", value: { kind: "count", value: 12 }, detail: { posText: "9 Running", text: " · 3 Stopped" } },
    { k: "REST 请求 / 分", value: { kind: "count", value: 1240, comma: true }, detail: { text: "P95 延迟 84ms" } },
    { k: "调度队列 · Queue", value: { kind: "count", value: 3 }, detail: { text: "回测 / 同步任务" } },
    { k: "错误率 · Error Rate", value: { kind: "static", text: "0.02%", pos: true }, detail: { text: "近 1h · 健康" } },
  ],
  podsTitle: "实例 · Pods (3)",
  pods: [
    { name: "freqtrade-orch-7c9d-abc12", node: "node-sg-1", status: { label: "Running", color: "var(--success)" }, cpu: "0.42", mem: "612Mi", restarts: "0", uptime: "6d 4h" },
    { name: "freqtrade-orch-7c9d-de345", node: "node-sg-2", status: { label: "Running", color: "var(--success)" }, cpu: "0.38", mem: "588Mi", restarts: "0", uptime: "6d 4h" },
    { name: "freqtrade-orch-7c9d-fg678", node: "node-sg-3", status: { label: "Running", color: "var(--success)" }, cpu: "0.51", mem: "634Mi", restarts: "1", restartWarn: true, uptime: "2d 1h" },
  ],
  resources: [
    { label: "CPU", width: "44%", color: "var(--brand)", value: "1.31 / 3.0" },
    { label: "内存 Memory", width: "40%", color: "var(--blue)", value: "1.8 / 4.5Gi" },
    { label: "网络 I/O", width: "28%", color: "var(--blue-soft)", value: "3.2 MB/s" },
  ],
  deps: [
    { icon: { kind: "db" }, name: "Redis Queue", badge: { variant: "run", label: "Healthy" } },
    { icon: { kind: "db" }, name: "PostgreSQL", badge: { variant: "run", label: "Healthy" } },
    { icon: { kind: "text", text: "B" }, name: "Binance API", meta: "12ms", badge: { variant: "run", label: "Healthy" } },
    { icon: { kind: "text", text: "By" }, name: "Bybit API", meta: "220ms", badge: { variant: "warn", label: "Degraded" } },
  ],
  roster: {
    kind: "bots",
    title: "托管机器人 · Bot Containers",
    linkTo: "/bots",
    items: [
      { sym: "₿", name: "BTC Trend Bot", sub: "ft-bot-btc-01 · node-sg-1", badge: { variant: "run", label: "Running" } },
      { sym: "Ξ", symStyle: { background: "rgba(94,234,212,.12)", color: "var(--brand)" }, name: "ETH Mean Rev", sub: "ft-bot-eth-02 · node-sg-2", badge: { variant: "dry", label: "Dry-run" } },
      { sym: "◎", symStyle: { background: "rgba(148,163,184,.1)", color: "var(--text-dim)" }, name: "SOL Breakout", sub: "ft-bot-sol-03 · node-sg-3", badge: { variant: "neutral", label: "Stopped", dot: false }, dim: true },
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
  { title: "扩缩容 Scale", desc: "调整运行副本数（运行中 3 / 期望 3）。", buttonLabel: "应用", opMsg: "已提交扩缩容", stepper: 3 },
  { title: "滚动重启 Rolling Restart", desc: "逐个重建 Pod，不中断托管 Bot 运行。", buttonLabel: "重启", opMsg: "已触发滚动重启" },
  { title: "热重载配置 Reload", desc: "重新加载编排配置，无需重启进程。", buttonLabel: "重载", opMsg: "配置已热重载" },
  { title: "排空并重新调度 Drain", desc: "将实例从当前节点迁移并重新调度。", buttonLabel: "排空", opMsg: "已开始排空" },
  { title: "清空任务队列 Clear Queue", desc: "清除待处理的回测与同步任务（当前 3）。", buttonLabel: "清空", opMsg: "队列已清空" },
  { title: "拉取镜像并重建 Redeploy", desc: "拉取最新镜像标签并重新部署。", buttonLabel: "重建", opMsg: "已开始重建" },
];

export const FREQTRADE_DANGER: OperationRow[] = [
  { title: "紧急停机 Emergency Stop", desc: "立即停止该引擎及其托管的全部 Bot，挂起运行任务。", buttonLabel: "紧急停机", opMsg: "已紧急停机", danger: true },
  { title: "销毁并重建服务 Tear Down", desc: "删除 Deployment 并按当前配置重建，期间服务不可用。", buttonLabel: "销毁重建", opMsg: "已开始重建服务", danger: true },
];

/* =========================================================================
   TRADINGAGENTS
   ========================================================================= */
export const TRADINGAGENTS_MONITOR: MonitorData = {
  metrics: [
    { k: "活跃 Agents", value: { kind: "count", value: 8 }, detail: { text: "全部在线" } },
    { k: "分析队列 · Queue", value: { kind: "count", value: 6 }, detail: { text: "触发 HPA 扩容" } },
    { k: "Tokens / 分", value: { kind: "count", value: 24.8, dec: 1, suffix: "K" }, detail: { text: "本月 4.8M / 10M" } },
    { k: "平均分析耗时", value: { kind: "static", text: "9.2", unit: "s" }, detail: { text: "P95 14.6s" } },
  ],
  podsTitle: "实例 · Pods (4)",
  pods: [
    { name: "tradingagents-wk-5f2a-aa01", node: "node-sg-2", status: { label: "Running", color: "var(--success)" }, cpu: "1.12", mem: "1.8Gi", restarts: "0", uptime: "3d 2h" },
    { name: "tradingagents-wk-5f2a-bb02", node: "node-sg-4", status: { label: "Running", color: "var(--success)" }, cpu: "0.98", mem: "1.6Gi", restarts: "0", uptime: "3d 2h" },
    { name: "tradingagents-wk-5f2a-cc03", node: "node-sg-1", status: { label: "Running", color: "var(--success)" }, cpu: "1.04", mem: "1.7Gi", restarts: "0", uptime: "11h" },
    { name: "tradingagents-wk-5f2a-dd04", node: "node-sg-3", status: { label: "Scaling", color: "var(--warn)" }, cpu: "0.61", mem: "1.1Gi", restarts: "0", uptime: "2m" },
  ],
  resources: [
    { label: "CPU", width: "62%", color: "var(--brand)", value: "3.75 / 6.0" },
    { label: "内存 Memory", width: "55%", color: "var(--blue)", value: "6.2 / 12Gi" },
    { label: "Gateway QPS", width: "34%", color: "var(--blue-soft)", value: "3.4 req/s" },
  ],
  deps: [
    { icon: { kind: "gateway" }, name: "Model Gateway", meta: "Anthropic", badge: { variant: "run", label: "Healthy" } },
    { icon: { kind: "db" }, name: "Redis Queue", badge: { variant: "run", label: "Healthy" } },
    { icon: { kind: "feed" }, name: "Market Data Feed", meta: "2s 延迟", badge: { variant: "run", label: "Healthy" } },
    { icon: { kind: "text", text: "V" }, name: "Vector Store", meta: "pgvector", badge: { variant: "run", label: "Healthy" } },
  ],
  roster: {
    kind: "agents",
    title: "Agent 编排 · Roster (8)",
    badgeLabel: "8 在线",
    items: [
      { letter: "M", name: "Market Analyst", role: "市场结构分析" },
      { letter: "T", name: "Technical Analyst", role: "技术指标分析" },
      { letter: "S", name: "Sentiment Analyst", role: "新闻 / 情绪" },
      { letter: "↑", style: { background: "rgba(34,197,94,.12)", color: "var(--success)" }, name: "Bull Researcher", role: "多头观点" },
      { letter: "↓", style: { background: "rgba(239,68,68,.12)", color: "#FCA5A5" }, name: "Bear Researcher", role: "空头观点" },
      { letter: "$", style: { background: "rgba(59,130,246,.12)", color: "var(--blue-soft)" }, name: "Trader Agent", role: "综合交易建议" },
      { letter: "!", style: { background: "rgba(245,158,11,.12)", color: "var(--warn)" }, name: "Risk Manager", role: "风险评估" },
      { letter: "P", name: "Portfolio Manager", role: "仓位建议" },
    ],
  },
  logs: [
    { time: "10:41:05", level: "ok", msg: "[worker-cc03] analysis complete BTC/USDT 1h · conf=0.72 · 9.4s" },
    { time: "10:40:51", level: "info", msg: "[gateway] anthropic claude-sonnet · 18,420 tokens · 200 OK" },
    { time: "10:40:12", level: "warn", msg: "[hpa] queue depth 22 > 20 · scaling 3 → 4 replicas" },
    { time: "10:39:48", level: "info", msg: "[orchestrator] dispatch market-analysis ETH/USDT to worker-aa01" },
    { time: "10:38:30", level: "dbg", msg: "[risk-agent] signal review SOL/USDT · risk_level=high · block" },
    { time: "10:35:02", level: "info", msg: "[worker-bb02] backtest review bt_7741 · 3 agents · 11.2s" },
    { time: "10:31:19", level: "ok", msg: "[worker-aa01] report agent_rpt_5521 persisted · pgvector" },
    { time: "10:24:55", level: "info", msg: "[gateway] usage 4.8M / 10M tokens this month (48%)" },
  ],
};

export const TRADINGAGENTS_OPERATIONS: OperationRow[] = [
  { title: "扩缩容 Scale", desc: "调整 Worker 副本数（运行中 4 / 期望 4）。", buttonLabel: "应用", opMsg: "已提交扩缩容", stepper: 4 },
  { title: "滚动重启 Rolling Restart", desc: "逐个重建 Worker Pod，进行中的分析会重新入队。", buttonLabel: "重启", opMsg: "已触发滚动重启" },
  { title: "清空分析队列 Clear Queue", desc: "清除待处理的分析任务（当前 6）。", buttonLabel: "清空", opMsg: "队列已清空" },
  { title: "重连模型网关 Reconnect Gateway", desc: "重新建立与 LLM 网关的连接并刷新凭证。", buttonLabel: "重连", opMsg: "网关已重连" },
  { title: "重载 Prompt 模板 Reload Prompts", desc: "从配置中心重新加载 Agent Prompt 模板。", buttonLabel: "重载", opMsg: "模板已重载" },
  { title: "排空并重新调度 Drain", desc: "将实例从当前节点迁移并重新调度。", buttonLabel: "排空", opMsg: "已开始排空" },
];

export const TRADINGAGENTS_DANGER: OperationRow[] = [
  { title: "紧急停机 Emergency Stop", desc: "立即停止该引擎，丢弃队列中未完成的分析任务。", buttonLabel: "紧急停机", opMsg: "已紧急停机", danger: true },
  { title: "销毁并重建服务 Tear Down", desc: "删除 Deployment 并按当前配置重建，期间分析不可用。", buttonLabel: "销毁重建", opMsg: "已开始重建服务", danger: true },
];
