/* =========================================================================
   官网首页 · 数据模型（1:1 转写自设计稿 策舟 StratArk 官网.html + js/site.js）
   ========================================================================= */

/* ---------------- 导航 ---------------- */
export interface NavLink {
  href: string;
  label: string;
}
export const NAV_LINKS: NavLink[] = [
  { href: "#modules", label: "home.nav.modules" },
  { href: "#flow", label: "home.nav.flow" },
  { href: "#safety", label: "home.nav.safety" },
  { href: "#arch", label: "home.nav.arch" },
];

/* ---------------- Hero ---------------- */
export const TRUST_ITEMS = [
  "home.trust.traders",
  "home.trust.quants",
  "home.trust.research",
  "home.trust.studios",
  "home.trust.assetTeams",
];

/* ---------------- 核心价值 ---------------- */
export interface ValueCard {
  icon: "ai" | "quant" | "exec" | "risk";
  iconClass: string;
  title: string;
  desc: string;
}
export const VALUE_CARDS: ValueCard[] = [
  { icon: "ai", iconClass: "ico-brand", title: "home.value.ai.title", desc: "home.value.ai.desc" },
  { icon: "quant", iconClass: "ico-blue", title: "home.value.quant.title", desc: "home.value.quant.desc" },
  { icon: "exec", iconClass: "ico-green", title: "home.value.exec.title", desc: "home.value.exec.desc" },
  { icon: "risk", iconClass: "ico-amber", title: "home.value.risk.title", desc: "home.value.risk.desc" },
];

/* ---------------- 产品模块 ---------------- */
export type ModuleIcon = "ai" | "strategies" | "bots" | "backtests" | "risk" | "signals";
export interface ModuleItem {
  tabTitle: string;
  tabSub: string;
  icon: ModuleIcon;
  to: string;
  desc: string;
  /** rows 型：键值对列表 + 标签；bars 型：柱状图 + 指标列。 */
  type: "rows" | "bars";
  rows?: [string, string][];
  feats?: string[];
  metrics?: [string, string][];
}
export const MODULES: ModuleItem[] = [
  {
    tabTitle: "home.module.ai.title", tabSub: "home.module.ai.sub", icon: "ai", to: "/ai-research",
    desc: "home.module.ai.desc",
    type: "rows",
    rows: [["home.module.ai.recommendation", "home.preview.afterAnalysis"], ["home.module.ai.confidence", "home.preview.afterGateway"], ["home.module.ai.entry", "home.preview.afterAnalysis"], ["home.module.ai.risk", "home.preview.afterRisk"]],
    feats: ["home.module.ai.agent.market", "home.module.ai.agent.technical", "home.module.ai.agent.sentiment", "home.module.ai.agent.bullBear", "home.module.ai.agent.risk", "home.module.ai.agent.portfolio"],
  },
  {
    tabTitle: "home.module.strategy.title", tabSub: "home.module.strategy.sub", icon: "strategies", to: "/strategy",
    desc: "home.module.strategy.desc",
    type: "rows",
    rows: [["home.module.strategy.draft", "home.module.strategy.trend"], ["home.module.strategy.market", "home.module.strategy.marketValue"], ["home.module.strategy.return", "home.preview.afterBacktest"], ["home.module.strategy.drawdown", "home.preview.afterBacktest"]],
    feats: ["home.tag.trend", "home.tag.range", "home.tag.breakout", "home.tag.aiAssist", "home.tag.riskStrategy", "home.tag.versioning"],
  },
  {
    tabTitle: "home.module.bot.title", tabSub: "home.module.bot.sub", icon: "bots", to: "/bots",
    desc: "home.module.bot.desc",
    type: "rows",
    rows: [["home.module.bot.runtime", "home.preview.afterRuntime"], ["home.module.bot.mode", "home.tag.dryRun"], ["home.module.bot.todayReturn", "home.preview.afterRuntime"], ["home.module.bot.positions", "home.preview.afterRuntime"]],
    feats: ["home.tag.createStop", "home.tag.dryRun", "home.tag.equity", "home.tag.aiSummary", "home.tag.rawLogs", "home.tag.riskStatus"],
  },
  {
    tabTitle: "home.module.backtest.title", tabSub: "home.module.backtest.sub", icon: "backtests", to: "/backtest",
    desc: "home.module.backtest.desc",
    type: "bars",
    metrics: [["home.module.backtest.totalReturn", "home.preview.afterBacktest"], ["home.module.backtest.maxDd", "home.preview.afterBacktest"], ["home.module.backtest.sharpe", "home.preview.afterBacktest"], ["home.module.backtest.winRate", "home.preview.afterBacktest"]],
  },
  {
    tabTitle: "home.module.risk.title", tabSub: "home.module.risk.sub", icon: "risk", to: "/risk",
    desc: "home.module.risk.desc",
    type: "rows",
    rows: [["home.module.risk.dailyLoss", "3%"], ["home.module.risk.maxDrawdown", "10%"], ["home.module.risk.maxPosition", "5%"], ["home.module.risk.maxLeverage", "3x"]],
    feats: ["home.tag.account", "home.tag.bot", "home.tag.strategy", "home.tag.pair", "home.tag.order", "home.tag.aiSignal"],
  },
  {
    tabTitle: "home.module.signal.title", tabSub: "home.module.signal.sub", icon: "signals", to: "/signals",
    desc: "home.module.signal.desc",
    type: "rows",
    rows: [["home.module.signal.latest", "home.preview.afterSignal"], ["home.module.signal.confidence", "home.preview.afterReview"], ["home.hero.risk", "home.preview.afterRisk"], ["home.module.signal.status", "home.preview.afterReview"]],
    feats: ["home.tag.strategySignal", "home.tag.aiSignal", "home.tag.manual", "Webhook", "TradingView", "home.tag.stateMachine"],
  },
];
/** Backtest 柱状图高度（site.js moduleHTML 内联）。 */
export const BACKTEST_BARS = [44, 62, 78, 58, 86, 70, 96, 82];

/* ---------------- 运行流程 ---------------- */
export interface FlowStep {
  n: string;
  title: string;
  desc: string;
}
export const FLOW_STEPS: FlowStep[] = [
  { n: "01", title: "home.flow.exchange.title", desc: "home.flow.exchange.desc" },
  { n: "02", title: "home.flow.bot.title", desc: "home.flow.bot.desc" },
  { n: "03", title: "home.flow.dryRun.title", desc: "home.flow.dryRun.desc" },
  { n: "04", title: "home.flow.ai.title", desc: "home.flow.ai.desc" },
  { n: "05", title: "home.flow.backtest.title", desc: "home.flow.backtest.desc" },
  { n: "06", title: "home.flow.live.title", desc: "home.flow.live.desc" },
];

/* ---------------- AI Research Room ---------------- */
export const AIR_LIST = [
  "home.aiRoom.list1",
  "home.aiRoom.list2",
  "home.aiRoom.list3",
  "home.aiRoom.list4",
];
export interface AirZone {
  label: string;
  value: string;
  tone?: "pos" | "neg";
}
export const AIR_ZONES: AirZone[] = [
  { label: "home.aiRoom.zone.entry", value: "home.preview.afterAnalysis" },
  { label: "home.aiRoom.zone.stop", value: "home.preview.afterRisk", tone: "neg" },
  { label: "home.aiRoom.zone.target", value: "home.preview.afterAnalysis", tone: "pos" },
];
export interface AirAgent {
  color: string;
  name: string;
  note: string;
}
export const AIR_AGENTS: AirAgent[] = [
  { color: "var(--blue)", name: "aiResearch.agentName.technical", note: "home.aiRoom.note.technical" },
  { color: "var(--brand)", name: "aiResearch.agentName.sentiment", note: "home.aiRoom.note.sentiment" },
  { color: "var(--success)", name: "aiResearch.agentName.bull", note: "home.aiRoom.note.bull" },
  { color: "var(--danger)", name: "aiResearch.agentName.bear", note: "home.aiRoom.note.bear" },
  { color: "var(--warn)", name: "aiResearch.agentName.risk", note: "home.aiRoom.note.risk" },
];

/* ---------------- 风险控制 ---------------- */
export interface SafetyCard {
  icon: "shield" | "lock" | "audit" | "warn";
  title: string;
  desc: string;
}
export const SAFETY_CARDS: SafetyCard[] = [
  { icon: "shield", title: "home.safety.liveConfirm.title", desc: "home.safety.liveConfirm.desc" },
  { icon: "lock", title: "home.safety.key.title", desc: "home.safety.key.desc" },
  { icon: "audit", title: "home.safety.audit.title", desc: "home.safety.audit.desc" },
  { icon: "warn", title: "home.safety.blocks.title", desc: "home.safety.blocks.desc" },
];

/* ---------------- 技术架构 ---------------- */
export interface ArchNode {
  tag: string;
  name: string;
  desc: string;
}
export const ARCH_NODES: ArchNode[] = [
  { tag: "home.arch.tag.engine", name: "Freqtrade", desc: "home.arch.freqtrade" },
  { tag: "home.arch.tag.aiLayer", name: "TradingAgents", desc: "home.arch.tradingAgents" },
  { tag: "home.arch.tag.backend", name: "FastAPI", desc: "home.arch.backend" },
  { tag: "home.arch.tag.web", name: "React UI", desc: "home.arch.web" },
];

/* ---------------- 页脚 ---------------- */
export interface FooterLink {
  label: string;
  href: string;
}
export interface FooterCol {
  heading: string;
  links: FooterLink[];
}
export const FOOTER_COLS: FooterCol[] = [
  {
    heading: "home.footer.product",
    links: [
      { label: "home.footer.dashboard", href: "/dashboard" },
      { label: "home.footer.aiResearch", href: "/ai-research" },
      { label: "home.footer.strategy", href: "/strategy" },
      { label: "home.footer.backtest", href: "/backtest" },
    ],
  },
  {
    heading: "home.footer.platform",
    links: [
      { label: "home.footer.riskCenter", href: "/risk" },
      { label: "home.footer.signalCenter", href: "/signals" },
      { label: "home.footer.flow", href: "#flow" },
      { label: "home.footer.arch", href: "#arch" },
    ],
  },
  {
    heading: "home.footer.resources",
    links: [
      { label: "home.footer.market", href: "/market" },
      { label: "home.footer.bots", href: "/bots" },
      { label: "home.footer.user", href: "/user" },
      { label: "home.footer.login", href: "/login" },
    ],
  },
];
