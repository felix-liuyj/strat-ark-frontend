import type { BadgeVariant } from "@/components/Badge";

/** 类别 / 结果对应的标签与徽标变体。 */
export type CatKey = "live" | "risk" | "trade" | "bot" | "strategy" | "security" | "system" | "auth";
export type ResKey = "ok" | "blocked" | "fail" | "pending";
export type RoleKey = "admin" | "system" | "user";

interface BadgeDef {
  label: string;
  variant: BadgeVariant;
}

/** category -> { label, badge variant } */
export const CAT: Record<CatKey, BadgeDef> = {
  live: { label: "audit.catLive", variant: "live" },
  risk: { label: "audit.catRisk", variant: "warn" },
  trade: { label: "audit.catTrade", variant: "dry" },
  bot: { label: "audit.catBot", variant: "run" },
  strategy: { label: "audit.catStrategy", variant: "neutral" },
  security: { label: "audit.catSecurity", variant: "warn" },
  system: { label: "audit.catSystem", variant: "neutral" },
  auth: { label: "audit.catAuth", variant: "dry" },
};

/** result -> { label, badge variant } */
export const RES: Record<ResKey, BadgeDef> = {
  ok: { label: "audit.resOk", variant: "run" },
  blocked: { label: "audit.resBlocked", variant: "live" },
  fail: { label: "audit.resFail", variant: "live" },
  pending: { label: "audit.resPending", variant: "warn" },
};

/** actor -> [头像字符, 头像样式后缀] */
export const AV: Record<string, [string, string]> = {
  "Alex Chen": ["A", ""],
  "Wei Zhang": ["W", ""],
  "Mei Lin": ["M", ""],
  system: ["S", "sys"],
  "risk-engine": ["R", "sys"],
  "api-bot": ["API", "api"],
};

/** meta 字段标签映射（值为 i18n key；2FA / Request ID / API Key / Tokens 等英文标签保持原值）。 */
export const META_LABELS: Record<string, string> = {
  reason: "audit.metaReason",
  rule: "audit.metaRule",
  before: "audit.metaBefore",
  after: "audit.metaAfter",
  "2fa": "2FA",
  request: "Request ID",
  action: "audit.metaAction",
  bot: "audit.metaBot",
  mode: "audit.metaMode",
  strategy: "audit.metaStrategy",
  exchange: "audit.metaExchange",
  timeframe: "audit.metaTimeframe",
  report: "audit.metaReport",
  confidence: "audit.metaConfidence",
  decision: "audit.metaDecision",
  tokens: "Tokens",
  latency: "audit.metaLatency",
  size: "audit.metaSize",
  pnl: "audit.metaPnl",
  price: "audit.metaPrice",
  field: "audit.metaField",
  approval: "audit.metaApproval",
  key: "API Key",
  scope: "audit.metaScope",
  provider: "audit.metaProvider",
  device: "audit.metaDevice",
  session: "audit.metaSession",
  email: "audit.metaEmail",
  service: "audit.metaService",
  namespace: "audit.metaNamespace",
  replicas: "audit.metaReplicas",
  image: "audit.metaImage",
  streak: "audit.metaStreak",
  cooldown: "audit.metaCooldown",
  equity: "audit.metaEquity",
  bots: "audit.metaBot",
  method: "audit.metaMethod",
  attempts: "audit.metaAttempts",
  stopped: "audit.metaStopped",
  trigger: "audit.metaTrigger",
  version: "audit.metaVersion",
};

export interface AuditEntry {
  time: string;
  actor: string;
  role: RoleKey;
  cat: CatKey;
  action: string;
  target: string;
  result: ResKey;
  ip: string;
  meta: Record<string, string>;
}

/** [time, actor, role, cat, action, target, result, ip, meta{}] */
export const ENTRIES: AuditEntry[] = [
  {
    time: "06-06 10:41:02",
    actor: "Alex Chen",
    role: "admin",
    cat: "live",
    action: "audit.actLiveMode",
    target: "BTC Trend Bot",
    result: "blocked",
    ip: "103.86.21.7",
    meta: { reason: "audit.mvUnrealizedOverLimit", rule: "daily_loss_limit", before: "dry_run", after: "live", "2fa": "verified", request: "req_9af31c2e" },
  },
  {
    time: "06-06 10:38:55",
    actor: "risk-engine",
    role: "system",
    cat: "risk",
    action: "audit.actAutoBlockOrder",
    target: "audit.tgtEthLong31",
    result: "blocked",
    ip: "10.0.4.12",
    meta: { reason: "audit.mvExposureOverThreshold", rule: "max_position_size", action: "block_order", bot: "ETH Mean Rev", request: "req_71b0d4a9" },
  },
  {
    time: "06-06 10:30:14",
    actor: "Alex Chen",
    role: "admin",
    cat: "bot",
    action: "audit.actStartBot",
    target: "ETH Mean Rev",
    result: "ok",
    ip: "103.86.21.7",
    meta: { mode: "dry_run", strategy: "RSI-BB v3", exchange: "Binance", timeframe: "5m", request: "req_44c1e8b0" },
  },
  {
    time: "06-06 10:25:48",
    actor: "system",
    role: "system",
    cat: "system",
    action: "audit.actTaAnalysisDone",
    target: "BTC/USDT · 1h",
    result: "ok",
    ip: "10.0.6.3",
    meta: { report: "agent_rpt_5521", confidence: "0.72", decision: "watch", tokens: "18,420", latency: "9.4s" },
  },
  {
    time: "06-06 10:12:03",
    actor: "Wei Zhang",
    role: "user",
    cat: "trade",
    action: "audit.actManualClose",
    target: "audit.tgtSolShort",
    result: "ok",
    ip: "58.246.0.94",
    meta: { size: "42 SOL", pnl: "+$184", price: "168.20", bot: "SOL Breakout", request: "req_22da90f1" },
  },
  {
    time: "06-06 09:58:31",
    actor: "Alex Chen",
    role: "admin",
    cat: "strategy",
    action: "audit.actEditStrategyParams",
    target: "TrendV1",
    result: "pending",
    ip: "103.86.21.7",
    meta: { field: "stoploss", before: "-0.08", after: "-0.05", approval: "audit.mvNeedsReview", request: "req_8c0a17de" },
  },
  {
    time: "06-06 09:42:10",
    actor: "api-bot",
    role: "user",
    cat: "trade",
    action: "audit.actApiPlaceOrder",
    target: "audit.tgtBtcLong",
    result: "ok",
    ip: "203.0.113.45",
    meta: { key: "sk_live_····a91f", size: "0.18 BTC", price: "67,420", scope: "read/write", request: "req_5fe2b813" },
  },
  {
    time: "06-06 09:21:54",
    actor: "Mei Lin",
    role: "user",
    cat: "auth",
    action: "audit.actLoginGoogle",
    target: "mei.lin@gmail.com",
    result: "ok",
    ip: "120.85.44.2",
    meta: { provider: "Google", "2fa": "not_required", device: "macOS · Chrome", session: "sess_0b91" },
  },
  {
    time: "06-06 09:05:22",
    actor: "Alex Chen",
    role: "admin",
    cat: "security",
    action: "audit.actBindThirdParty",
    target: "GitHub @alexchen",
    result: "ok",
    ip: "103.86.21.7",
    meta: { provider: "GitHub", scope: "identity", email: "alex.chen@gmail.com", request: "req_3a7c0992" },
  },
  {
    time: "06-06 08:47:09",
    actor: "Alex Chen",
    role: "admin",
    cat: "system",
    action: "audit.actRestartService",
    target: "freqtrade-orchestrator",
    result: "ok",
    ip: "10.0.0.2",
    meta: { service: "freqtrade-orchestrator", namespace: "stratark-prod", replicas: "3/3", image: "2026.4.2", request: "req_ee14b7c0" },
  },
  {
    time: "06-06 08:30:41",
    actor: "risk-engine",
    role: "system",
    cat: "risk",
    action: "audit.actStreakCooldown",
    target: "SOL Breakout",
    result: "ok",
    ip: "10.0.4.12",
    meta: { rule: "cooldown_period", streak: "audit.mvStreak3", cooldown: "6h", action: "pause_bot" },
  },
  {
    time: "06-06 08:11:17",
    actor: "Wei Zhang",
    role: "user",
    cat: "security",
    action: "audit.actRevokeApiKey",
    target: "Old Script",
    result: "ok",
    ip: "58.246.0.94",
    meta: { key: "sk_live_····0b22", reason: "audit.mvUserRevoked", request: "req_9d22a4ff" },
  },
  {
    time: "06-06 07:55:03",
    actor: "Alex Chen",
    role: "admin",
    cat: "system",
    action: "audit.actUpdateRiskRule",
    target: "max_drawdown_limit",
    result: "ok",
    ip: "103.86.21.7",
    meta: { field: "max_drawdown", before: "12%", after: "10%", scope: "account", request: "req_71aa0c34" },
  },
  {
    time: "06-05 23:40:58",
    actor: "system",
    role: "system",
    cat: "system",
    action: "audit.actGenDailyReport",
    target: "audit.tgtDailyReport",
    result: "ok",
    ip: "10.0.6.3",
    meta: { report: "daily_2026_06_05", equity: "$248,512", pnl: "+2.84%", bots: "2 active" },
  },
  {
    time: "06-05 22:18:30",
    actor: "Mei Lin",
    role: "user",
    cat: "auth",
    action: "audit.act2faFailed",
    target: "mei.lin@gmail.com",
    result: "fail",
    ip: "120.85.44.2",
    meta: { method: "TOTP", attempts: "2 / 5", device: "iPhone · App", session: "-" },
  },
  {
    time: "06-05 21:02:14",
    actor: "Alex Chen",
    role: "admin",
    cat: "bot",
    action: "audit.actEmergencyStopAll",
    target: "audit.tgtAllRunningBots",
    result: "ok",
    ip: "103.86.21.7",
    meta: { scope: "all_bots", stopped: "3", trigger: "manual", request: "req_emg_0041" },
  },
  {
    time: "06-05 19:33:47",
    actor: "system",
    role: "system",
    cat: "system",
    action: "audit.actTaWorkerScale",
    target: "tradingagents-worker",
    result: "ok",
    ip: "10.0.0.2",
    meta: { service: "tradingagents-worker", replicas: "audit.mvReplicas2To4", trigger: "queue_depth > 20", request: "auto_hpa" },
  },
  {
    time: "06-05 18:05:09",
    actor: "Wei Zhang",
    role: "user",
    cat: "strategy",
    action: "audit.actApplyStrategy",
    target: "audit.tgtRsiToEthMeanRev",
    result: "ok",
    ip: "58.246.0.94",
    meta: { version: "v3", bot: "ETH Mean Rev", request: "req_2c80aa1b" },
  },
];

/** 类别筛选 chip（与原型 #catChips 顺序一致；label 为 i18n key）。 */
export const CAT_FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "common.all" },
  { key: "live", label: "audit.catLive" },
  { key: "risk", label: "audit.catRisk" },
  { key: "trade", label: "audit.catTrade" },
  { key: "bot", label: "audit.catBot" },
  { key: "strategy", label: "audit.catStrategy" },
  { key: "security", label: "audit.filterSecurity" },
  { key: "system", label: "audit.catSystem" },
  { key: "auth", label: "audit.catAuth" },
];

/** 角色标签 i18n key（与原型三元判断一致；渲染处 t() 解析）。 */
export function roleLabel(role: RoleKey): string {
  return role === "admin" ? "audit.roleAdmin" : role === "system" ? "audit.roleSystem" : "audit.roleUser";
}

/** 事件 ID（与原型 eid 推导一致）。 */
export function eventId(i: number): string {
  return "evt_" + (8421 - i).toString(16) + "f" + (i + 3);
}

/** 链式签名哈希（与原型 sig 推导一致）。 */
export function signatureHash(i: number): string {
  return "sha256:" + (0xa3f0b1 + i * 7919).toString(16) + "…" + (0x9e + i).toString(16);
}
