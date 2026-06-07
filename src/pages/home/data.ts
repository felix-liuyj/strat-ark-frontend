/* =========================================================================
   官网首页 · 数据模型（1:1 转写自设计稿 策舟 StratArk 官网.html + js/site.js）
   ========================================================================= */

/* ---------------- 导航 ---------------- */
export interface NavLink {
  href: string;
  label: string;
}
export const NAV_LINKS: NavLink[] = [
  { href: "#modules", label: "产品模块" },
  { href: "#flow", label: "运行流程" },
  { href: "#safety", label: "风险控制" },
  { href: "#arch", label: "技术架构" },
];

/* ---------------- Hero ---------------- */
export const TRUST_ITEMS = ["加密资产交易者", "量化策略开发者", "投研团队", "交易工作室", "小型资管团队"];

/* ---------------- 核心价值 ---------------- */
export interface ValueCard {
  icon: "ai" | "quant" | "exec" | "risk";
  iconClass: string;
  title: string;
  desc: string;
}
export const VALUE_CARDS: ValueCard[] = [
  { icon: "ai", iconClass: "ico-brand", title: "AI 投研", desc: "多智能体分析市场结构、技术面、情绪面与风险因素，输出结构化分析报告。" },
  { icon: "quant", iconClass: "ico-blue", title: "量化策略", desc: "基于可回测、可执行、可复盘的策略体系，减少主观交易干扰。" },
  { icon: "exec", iconClass: "ico-green", title: "交易执行", desc: "封装 Freqtrade 机器人能力，支持策略执行、模拟盘、实盘与日志追踪。" },
  { icon: "risk", iconClass: "ico-amber", title: "风险控制", desc: "独立风控中心限制亏损、回撤、仓位、杠杆与异常行情风险。" },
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
    tabTitle: "AI Research Room", tabSub: "多智能体协作投研", icon: "ai", to: "/ai-research",
    desc: "不是普通聊天窗口，而是结构化投研会议室。八类智能体协作输出综合结论、信心分数与多空观点对比。",
    type: "rows",
    rows: [["综合建议", "Watch"], ["信心分数", "72%"], ["入场区间", "68,100 – 68,800"], ["风险等级", "Medium"]],
    feats: ["Market Analyst", "Technical", "Sentiment", "Bull / Bear", "Risk Manager", "Portfolio"],
  },
  {
    tabTitle: "Strategy Lab", tabSub: "构建、管理与迭代策略", icon: "strategies", to: "/strategy",
    desc: "构建、管理、回测并迭代可执行的量化交易策略。支持版本管理、参数预设与风险标签。",
    type: "rows",
    rows: [["Trend EMA RSI V1", "趋势跟踪"], ["适用行情", "单边趋势"], ["最近回测收益", "+18.4%"], ["最大回撤", "-7.2%"]],
    feats: ["趋势", "震荡", "突破", "AI 辅助", "风控策略", "版本管理"],
  },
  {
    tabTitle: "Bot Control", tabSub: "从模拟盘到实盘全流程", icon: "bots", to: "/bots",
    desc: "统一管理交易机器人，从模拟盘到实盘执行全流程可追踪。用户不直接接触底层配置文件。",
    type: "rows",
    rows: [["BTC Trend Bot", "Running"], ["运行模式", "Dry-run"], ["今日收益", "+2.3%"], ["当前持仓", "2"]],
    feats: ["创建 / 启停", "Dry-run", "实时权益", "AI 摘要", "原始日志", "风控状态"],
  },
  {
    tabTitle: "Backtest Center", tabSub: "历史数据验证策略表现", icon: "backtests", to: "/backtest",
    desc: "用历史数据验证策略表现，评估收益、回撤、胜率与交易质量，支持多策略对比与 AI 复盘。",
    type: "bars",
    metrics: [["Total Return", "+23.8%"], ["Max DD", "-9.1%"], ["Sharpe", "1.84"], ["Win Rate", "57%"]],
  },
  {
    tabTitle: "Risk Center", tabSub: "仓位 / 回撤 / 杠杆约束", icon: "risk", to: "/risk",
    desc: "通过仓位、回撤、亏损、杠杆与异常行情限制保护交易系统。多层风控，高风险告警静态可见。",
    type: "rows",
    rows: [["Daily Loss Limit", "3%"], ["Max Drawdown", "10%"], ["Max Position", "5%"], ["Max Leverage", "3x"]],
    feats: ["账户级", "Bot 级", "策略级", "交易对级", "订单级", "AI 信号级"],
  },
  {
    tabTitle: "Signal Center", tabSub: "集中管理交易信号", icon: "signals", to: "/signals",
    desc: "集中管理 AI、策略与外部来源生成的交易信号，覆盖生成、审核、批准、执行的完整状态流。",
    type: "rows",
    rows: [["BTC/USDT · Long", "AI + Strategy"], ["置信度", "72%"], ["风险", "Medium"], ["状态", "Pending"]],
    feats: ["策略信号", "AI 信号", "手动", "Webhook", "TradingView", "状态机"],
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
  { n: "01", title: "绑定交易所", desc: "添加 API Key，自动检测权限与提现风险。" },
  { n: "02", title: "创建 Bot 与策略", desc: "Web UI 完成配置，用户不直接接触底层文件。" },
  { n: "03", title: "Dry-run 模拟盘", desc: "无资金风险地验证策略与执行链路。" },
  { n: "04", title: "AI 投研分析", desc: "多智能体输出结构化结论、入场区间与风险等级。" },
  { n: "05", title: "回测验证", desc: "评估收益、回撤、胜率与交易质量。" },
  { n: "06", title: "人工确认实盘", desc: "通过风控检查与风险声明后切换 Live Mode。" },
];

/* ---------------- AI Research Room ---------------- */
export const AIR_LIST = [
  "综合结论 + 信心分数 + 入场 / 止损 / 止盈区间",
  "多头与空头观点并列对比",
  "AI 输出结构化 JSON，不以动画替代内容",
  "风控经理对信号进行二次审核",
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
  { color: "var(--blue)", name: "Technical Analyst", note: "动量短期走弱" },
  { color: "var(--brand)", name: "Sentiment Analyst", note: "情绪中性偏多" },
  { color: "var(--success)", name: "Bull Researcher", note: "趋势结构完好" },
  { color: "var(--danger)", name: "Bear Researcher", note: "关注 66.5K 支撑" },
  { color: "var(--warn)", name: "Risk Manager", note: "建议中等仓位" },
];

/* ---------------- 风险控制 ---------------- */
export interface SafetyCard {
  icon: "shield" | "lock" | "audit" | "warn";
  title: string;
  desc: string;
}
export const SAFETY_CARDS: SafetyCard[] = [
  { icon: "shield", title: "Live Mode 强确认", desc: "启动实盘前展示风险声明，策略参数修改需二次确认，紧急停止按钮固定展示。" },
  { icon: "lock", title: "API Key 加密存储", desc: "密钥不允许明文显示，检测提现权限与 IP 白名单，仅允许交易权限。" },
  { icon: "audit", title: "全量审计日志", desc: "所有交易操作均记录可审计日志，AI 结论可追溯数据来源。" },
  { icon: "warn", title: "多层风控拦截", desc: "单笔 / 每日亏损、最大回撤、单币种敞口、连亏冷却与异常行情自动停机。" },
];

/* ---------------- 技术架构 ---------------- */
export interface ArchNode {
  tag: string;
  name: string;
  desc: string;
}
export const ARCH_NODES: ArchNode[] = [
  { tag: "Engine", name: "Freqtrade", desc: "策略执行、回测、模拟盘与实盘下单。" },
  { tag: "AI Layer", name: "TradingAgents", desc: "多智能体分析、信号解释与风险建议。" },
  { tag: "Backend", name: "FastAPI", desc: "统一权限、配置、任务、日志与风控中台。" },
  { tag: "Web", name: "React UI", desc: "自定义产品体验层，整合全部能力。" },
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
    heading: "产品",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "AI Research", href: "/ai-research" },
      { label: "Strategy Lab", href: "/strategy" },
      { label: "Backtest", href: "/backtest" },
    ],
  },
  {
    heading: "平台",
    links: [
      { label: "Risk Center", href: "/risk" },
      { label: "Signal Center", href: "/signals" },
      { label: "运行流程", href: "#flow" },
      { label: "技术架构", href: "#arch" },
    ],
  },
  {
    heading: "资源",
    links: [
      { label: "Market 行情", href: "/market" },
      { label: "Bots", href: "/bots" },
      { label: "用户中心", href: "/user" },
      { label: "登录", href: "/login" },
    ],
  },
];
