/* =========================================================================
   Trades 交易记录页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key
   文案，互不引用。通用按钮/状态/表头复用 common.*（common.exportCsv /
   th.time / th.pair / th.side / th.size / th.pnl / th.duration / th.status 等），
   不在此重复登记。见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    /* 顶栏 */
    "trades.title": "Trades 交易记录",
    "trades.subtitle": "全部机器人的开仓、平仓与未完成订单",
    "trades.modeDry": "Dry-run 模拟盘",
    "trades.exportedToast": "交易记录已导出 · 开始下载",
    /* KPI 指标卡 */
    "trades.kpiTotal": "Total Trades · 总交易",
    "trades.kpiTotalDesc": "近 30 天",
    "trades.kpiWinRate": "Win Rate · 胜率",
    "trades.kpiWinRateDesc": "179 W / 133 L",
    "trades.kpiProfitFactor": "Profit Factor · 盈亏比",
    "trades.kpiProfitFactorDesc": "毛利 / 毛损",
    "trades.kpiNetPnl": "Net PnL · 净盈亏",
    /* 工具栏 */
    "trades.searchPair": "搜索交易对…",
    /* 状态筛选 chip（复刻 TRADE_FILTERS） */
    "trades.filterAll": "全部",
    "trades.filterOpen": "Open 持仓中",
    "trades.filterClosed": "Closed 已平仓",
    "trades.filterProfit": "盈利",
    "trades.filterLoss": "亏损",
    /* 表头：开仓 / 平仓（页面专属，非通用 th.*） */
    "trades.thOpen": "开仓",
    "trades.thClose": "平仓",
    "trades.thBot": "Bot",
    /* 行内文案 */
    "trades.holding": "持仓中",
    "trades.statusOpen": "Open",
    "trades.statusClosed": "Closed",
  },
  en: {
    "trades.title": "Trades",
    "trades.subtitle": "Opens, closes and open orders across all bots",
    "trades.modeDry": "Dry-run",
    "trades.exportedToast": "Trades exported · downloading",
    "trades.kpiTotal": "Total Trades",
    "trades.kpiTotalDesc": "Last 30 days",
    "trades.kpiWinRate": "Win Rate",
    "trades.kpiWinRateDesc": "179 W / 133 L",
    "trades.kpiProfitFactor": "Profit Factor",
    "trades.kpiProfitFactorDesc": "Gross profit / gross loss",
    "trades.kpiNetPnl": "Net PnL",
    "trades.searchPair": "Search a pair…",
    "trades.filterAll": "All",
    "trades.filterOpen": "Open",
    "trades.filterClosed": "Closed",
    "trades.filterProfit": "Profit",
    "trades.filterLoss": "Loss",
    "trades.thOpen": "Open",
    "trades.thClose": "Close",
    "trades.thBot": "Bot",
    "trades.holding": "Open",
    "trades.statusOpen": "Open",
    "trades.statusClosed": "Closed",
  },
} as const;
