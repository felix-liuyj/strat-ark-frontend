/* =========================================================================
   Bots 机器人列表页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key
   文案，互不引用。通用按钮/状态/表头复用 common.*（common.start / common.pause /
   common.view / th.mode / th.status / th.actions），不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "bots.title": "Bot Control",
    "bots.subtitle": "统一管理交易机器人，从模拟盘到实盘执行全流程可追踪",
    "bots.modeDry": "Dry-run 模拟盘",
    "bots.createBot": "+ 创建 Bot",
    /* KPI 指标卡 */
    "bots.kpiActive": "Active Bots · 运行中",
    "bots.dryLiveSummary": "2 个 Dry-run · 0 个 Live",
    "bots.kpiTodayPnl": "Today PnL · 今日",
    "bots.total": "合计",
    "bots.kpiOpenTrades": "Open Trades · 持仓",
    "bots.totalExposure": "总敞口",
    "bots.kpiRiskStatus": "Risk Status · 风险",
    "bots.allNormal": "全部正常",
    /* 工具栏 */
    "bots.searchBot": "搜索 Bot…",
    /* 状态筛选 chip（含全部，复刻 STATUS_FILTERS） */
    "bots.filterAll": "全部",
    "bots.filterRunning": "Running",
    "bots.filterDry": "Dry-run",
    "bots.filterStopped": "Stopped",
    /* 表头（页面专属，非通用 th.*） */
    "bots.thStrategy": "策略",
    "bots.thExchange": "交易所",
    "bots.thTodayReturn": "今日收益",
    "bots.thPositions": "持仓",
    /* 暂停 / 启动确认 */
    "bots.startBody": "将以 Dry-run 模拟盘模式启动该机器人。",
    "bots.pauseBody": "将暂停该机器人，当前持仓保持不变，可随时恢复。",
    "bots.actionQuestion": "？",
    "bots.startedToast": "已启动 · Dry-run",
    "bots.pausedToast": "已暂停",
    /* 风险声明 */
    "bots.riskNote":
      "每个 Bot 独立容器与配置，由平台统一编排。切换实盘需完成 Dry-run、通过风控检查并确认风险声明。紧急停止按钮在 Bot 详情页固定展示。",
  },
  en: {
    "bots.title": "Bot Control",
    "bots.subtitle": "Manage all trading bots — fully traceable from dry-run to live execution",
    "bots.modeDry": "Dry-run",
    "bots.createBot": "+ Create Bot",
    "bots.kpiActive": "Active Bots",
    "bots.dryLiveSummary": "2 Dry-run · 0 Live",
    "bots.kpiTodayPnl": "Today PnL",
    "bots.total": "total",
    "bots.kpiOpenTrades": "Open Trades",
    "bots.totalExposure": "Total exposure",
    "bots.kpiRiskStatus": "Risk Status",
    "bots.allNormal": "All normal",
    "bots.searchBot": "Search bots…",
    "bots.filterAll": "All",
    "bots.filterRunning": "Running",
    "bots.filterDry": "Dry-run",
    "bots.filterStopped": "Stopped",
    "bots.thStrategy": "Strategy",
    "bots.thExchange": "Exchange",
    "bots.thTodayReturn": "Today's return",
    "bots.thPositions": "Positions",
    "bots.startBody": "Starts this bot in Dry-run paper-trading mode.",
    "bots.pauseBody": "Pauses this bot; open positions are unchanged and can resume anytime.",
    "bots.actionQuestion": "?",
    "bots.startedToast": "Started · Dry-run",
    "bots.pausedToast": "Paused",
    "bots.riskNote":
      "Each bot runs in its own container and config, orchestrated by the platform. Switching to live requires a completed dry-run, passing risk checks and confirming the risk disclosure. The emergency-stop button is pinned on the bot detail page.",
  },
} as const;
