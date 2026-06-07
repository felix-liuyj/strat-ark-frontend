/** Strategy Lab 策略示例数据（与设计稿同序同值）。
 *  i18n：type/market/ret(非数值)/tags/params 值存 i18n key，渲染处 t()；
 *  risk/status 保留稳定逻辑 token，由页面映射到 key 后展示。 */
export type StrategyRisk = "high" | "medium" | "low";
export type StrategyStatus = "active" | "testing";

export interface Strategy {
  id: number;
  name: string;
  type: string; // i18n key（strategy.type*）
  ico: string;
  col: string; // 图标底色类 ico-*
  tf: string; // 时间周期；"全周期" 存 i18n key
  market: string; // i18n key（strategy.market*）
  risk: StrategyRisk;
  status: StrategyStatus;
  ret: string; // 数值串原样；非数值（防护）存 i18n key
  dd: string;
  win: string;
  sharpe: string;
  params: [string, string][]; // value 展示项存 i18n key
  eq: string; // equity 曲线 path 的 d（不含闭合）
  tags: string[]; // 展示项存 i18n key；时间周期项原样
}

export const STRATEGIES: Strategy[] = [
  {
    id: 0,
    name: "Trend EMA RSI V1",
    type: "strategy.typeTrend",
    ico: "trend",
    col: "ico-brand",
    tf: "15m / 1h",
    market: "strategy.marketTrend",
    risk: "medium",
    status: "active",
    ret: "+18.4%",
    dd: "-7.2%",
    win: "57%",
    sharpe: "1.84",
    params: [
      ["EMA Fast", "21"],
      ["EMA Slow", "55"],
      ["RSI Period", "14"],
      ["RSI Threshold", "52"],
      ["Stoploss", "-6%"],
      ["Trailing Stop", "1.5%"],
    ],
    eq: "M0,150 L60,142 L120,150 L180,120 L240,128 L300,96 L360,104 L420,72 L480,82 L540,52 L600,60 L660,34 L720,26",
    tags: ["strategy.catTrend", "strategy.riskMed", "15m/1h"],
  },
  {
    id: 1,
    name: "RSI Bollinger Reversion",
    type: "strategy.typeMeanRev",
    ico: "range",
    col: "ico-blue",
    tf: "5m / 15m",
    market: "strategy.marketRange",
    risk: "medium",
    status: "active",
    ret: "+11.2%",
    dd: "-5.4%",
    win: "63%",
    sharpe: "1.52",
    params: [
      ["RSI Period", "14"],
      ["BB Period", "20"],
      ["BB Std", "2.0"],
      ["Oversold", "30"],
      ["Stoploss", "-4%"],
      ["Max Open", "3"],
    ],
    eq: "M0,150 L60,140 L120,148 L180,130 L240,138 L300,118 L360,126 L420,100 L480,110 L540,84 L600,92 L660,70 L720,60",
    tags: ["strategy.catRange", "strategy.riskMed", "5m/15m"],
  },
  {
    id: 2,
    name: "Donchian Breakout",
    type: "strategy.typeBreakout",
    ico: "breakout",
    col: "ico-green",
    tf: "1h / 4h",
    market: "strategy.marketBreakout",
    risk: "high",
    status: "active",
    ret: "+24.6%",
    dd: "-12.8%",
    win: "48%",
    sharpe: "1.39",
    params: [
      ["Channel Period", "20"],
      ["Vol Filter", "1.5x"],
      ["ATR Period", "14"],
      ["Stoploss", "-9%"],
      ["Trailing Stop", "2.5%"],
      ["Max Open", "2"],
    ],
    eq: "M0,160 L60,150 L120,164 L180,120 L240,140 L300,96 L360,118 L420,70 L480,96 L540,48 L600,72 L660,30 L720,22",
    tags: ["strategy.catBreakout", "strategy.riskHigh", "1h/4h"],
  },
  {
    id: 3,
    name: "AI Signal Follower",
    type: "strategy.typeAi",
    ico: "ai",
    col: "ico-brand",
    tf: "1h",
    market: "strategy.marketAi",
    risk: "medium",
    status: "testing",
    ret: "+15.1%",
    dd: "-6.9%",
    win: "59%",
    sharpe: "1.71",
    params: [
      ["Min Confidence", "0.65"],
      ["Signal Source", "AI+Strategy"],
      ["Position Size", "3%"],
      ["Stoploss", "-5%"],
      ["Cooldown", "6h"],
      ["News Filter", "strategy.paramOn"],
    ],
    eq: "M0,150 L60,144 L120,150 L180,126 L240,134 L300,108 L360,116 L420,86 L480,96 L540,66 L600,76 L660,48 L720,40",
    tags: ["strategy.catAi", "strategy.riskMed", "1h"],
  },
  {
    id: 4,
    name: "Volatility Guard",
    type: "strategy.typeRiskGuard",
    ico: "shield",
    col: "ico-amber",
    tf: "strategy.tfAll",
    market: "strategy.marketGuard",
    risk: "low",
    status: "active",
    ret: "strategy.retGuard",
    dd: "-3.1%",
    win: "—",
    sharpe: "—",
    params: [
      ["Max Drawdown", "-10%"],
      ["Vol Threshold", "2.5%"],
      ["Max Exposure", "5%"],
      ["Liquidity Min", "$0.5B"],
      ["Daily Loss", "-3%"],
      ["Leverage Cap", "3x"],
    ],
    eq: "M0,120 L120,118 L240,122 L360,116 L480,120 L600,114 L720,118",
    tags: ["strategy.catRisk", "strategy.riskLow", "strategy.tagOverlay"],
  },
];
