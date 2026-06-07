/** Strategy Lab 策略示例数据（与设计稿同序同值）。 */
export interface Strategy {
  id: number;
  name: string;
  type: string;
  ico: string;
  col: string; // 图标底色类 ico-*
  tf: string;
  market: string;
  risk: string; // 高 / 中 / 低
  status: string; // 可用 / 测试中
  ret: string;
  dd: string;
  win: string;
  sharpe: string;
  params: [string, string][];
  eq: string; // equity 曲线 path 的 d（不含闭合）
  tags: string[];
}

export const STRATEGIES: Strategy[] = [
  {
    id: 0,
    name: "Trend EMA RSI V1",
    type: "趋势跟踪",
    ico: "trend",
    col: "ico-brand",
    tf: "15m / 1h",
    market: "单边趋势行情",
    risk: "中",
    status: "可用",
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
    tags: ["趋势", "中风险", "15m/1h"],
  },
  {
    id: 1,
    name: "RSI Bollinger Reversion",
    type: "均值回归",
    ico: "range",
    col: "ico-blue",
    tf: "5m / 15m",
    market: "震荡区间行情",
    risk: "中",
    status: "可用",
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
    tags: ["震荡", "中风险", "5m/15m"],
  },
  {
    id: 2,
    name: "Donchian Breakout",
    type: "突破",
    ico: "breakout",
    col: "ico-green",
    tf: "1h / 4h",
    market: "放量突破行情",
    risk: "高",
    status: "可用",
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
    tags: ["突破", "高风险", "1h/4h"],
  },
  {
    id: 3,
    name: "AI Signal Follower",
    type: "AI 辅助",
    ico: "✨",
    col: "ico-brand",
    tf: "1h",
    market: "AI 信号驱动",
    risk: "中",
    status: "测试中",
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
      ["News Filter", "开启"],
    ],
    eq: "M0,150 L60,144 L120,150 L180,126 L240,134 L300,108 L360,116 L420,86 L480,96 L540,66 L600,76 L660,48 L720,40",
    tags: ["AI 辅助", "中风险", "1h"],
  },
  {
    id: 4,
    name: "Volatility Guard",
    type: "风控策略",
    ico: "shield",
    col: "ico-amber",
    tf: "全周期",
    market: "风险过滤层",
    risk: "低",
    status: "可用",
    ret: "防护",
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
    tags: ["风控", "低风险", "叠加层"],
  },
];
