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
    tabTitle: "AI Research Room", tabSub: "home.module.ai.sub", icon: "ai", to: "/ai-research",
    desc: "home.module.ai.desc",
    type: "rows",
    rows: [["home.module.ai.recommendation", "status.watch"], ["home.module.ai.confidence", "72%"], ["home.module.ai.entry", "68,100 - 68,800"], ["home.module.ai.risk", "strategy.riskMed"]],
    feats: ["Market Analyst", "Technical", "Sentiment", "Bull / Bear", "Risk Manager", "Portfolio"],
  },
  {
    tabTitle: "Strategy Lab", tabSub: "home.module.strategy.sub", icon: "strategies", to: "/strategy",
    desc: "home.module.strategy.desc",
    type: "rows",
    rows: [["Trend EMA RSI V1", "home.module.strategy.trend"], ["home.module.strategy.market", "home.module.strategy.marketValue"], ["home.module.strategy.return", "+18.4%"], ["home.module.strategy.drawdown", "-7.2%"]],
    feats: ["home.tag.trend", "home.tag.range", "home.tag.breakout", "home.tag.aiAssist", "home.tag.riskStrategy", "home.tag.versioning"],
  },
  {
    tabTitle: "Bot Control", tabSub: "home.module.bot.sub", icon: "bots", to: "/bots",
    desc: "home.module.bot.desc",
    type: "rows",
    rows: [["BTC Trend Bot", "status.running"], ["home.module.bot.mode", "home.tag.dryRun"], ["home.module.bot.todayReturn", "+2.3%"], ["home.module.bot.positions", "2"]],
    feats: ["home.tag.createStop", "home.tag.dryRun", "home.tag.equity", "home.tag.aiSummary", "home.tag.rawLogs", "home.tag.riskStatus"],
  },
  {
    tabTitle: "Backtest Center", tabSub: "home.module.backtest.sub", icon: "backtests", to: "/backtest",
    desc: "home.module.backtest.desc",
    type: "bars",
    metrics: [["Total Return", "+23.8%"], ["Max DD", "-9.1%"], ["Sharpe", "1.84"], ["Win Rate", "57%"]],
  },
  {
    tabTitle: "Risk Center", tabSub: "home.module.risk.sub", icon: "risk", to: "/risk",
    desc: "home.module.risk.desc",
    type: "rows",
    rows: [["Daily Loss Limit", "3%"], ["Max Drawdown", "10%"], ["Max Position", "5%"], ["Max Leverage", "3x"]],
    feats: ["home.tag.account", "home.tag.bot", "home.tag.strategy", "home.tag.pair", "home.tag.order", "home.tag.aiSignal"],
  },
  {
    tabTitle: "Signal Center", tabSub: "home.module.signal.sub", icon: "signals", to: "/signals",
    desc: "home.module.signal.desc",
    type: "rows",
    rows: [["home.module.signal.btcLong", "home.module.signal.aiStrategy"], ["home.module.signal.confidence", "72%"], ["home.hero.risk", "strategy.riskMed"], ["home.module.signal.status", "status.pending"]],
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
  { label: "Entry", value: "68,100–68,800" },
  { label: "Stop", value: "66,500", tone: "neg" },
  { label: "Target", value: "70,500 · 72,000", tone: "pos" },
];
export interface AirAgent {
  color: string;
  name: string;
  note: string;
}
export const AIR_AGENTS: AirAgent[] = [
  { color: "var(--blue)", name: "Technical Analyst", note: "home.aiRoom.note.technical" },
  { color: "var(--brand)", name: "Sentiment Analyst", note: "home.aiRoom.note.sentiment" },
  { color: "var(--success)", name: "Bull Researcher", note: "home.aiRoom.note.bull" },
  { color: "var(--danger)", name: "Bear Researcher", note: "home.aiRoom.note.bear" },
  { color: "var(--warn)", name: "Risk Manager", note: "home.aiRoom.note.risk" },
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
  { tag: "Engine", name: "Freqtrade", desc: "home.arch.freqtrade" },
  { tag: "AI Layer", name: "TradingAgents", desc: "home.arch.tradingAgents" },
  { tag: "Backend", name: "FastAPI", desc: "home.arch.backend" },
  { tag: "Web", name: "React UI", desc: "home.arch.web" },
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
      { label: "Dashboard", href: "/dashboard" },
      { label: "AI Research", href: "/ai-research" },
      { label: "Strategy Lab", href: "/strategy" },
      { label: "Backtest", href: "/backtest" },
    ],
  },
  {
    heading: "home.footer.platform",
    links: [
      { label: "Risk Center", href: "/risk" },
      { label: "Signal Center", href: "/signals" },
      { label: "home.footer.flow", href: "#flow" },
      { label: "home.footer.arch", href: "#arch" },
    ],
  },
  {
    heading: "home.footer.resources",
    links: [
      { label: "home.footer.market", href: "/market" },
      { label: "Bots", href: "/bots" },
      { label: "home.footer.user", href: "/user" },
      { label: "home.footer.login", href: "/login" },
    ],
  },
];
