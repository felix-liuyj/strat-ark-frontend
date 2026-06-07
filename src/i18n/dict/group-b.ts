/* =========================================================================
   B 组页面 i18n 词典：bots / bot 详情 / 风控中心 / 交易所账户 / 设置 /
   审计日志 / 创建 Bot 向导 等用到、且基础词典 dict.ts 与 A 组 group-a.ts
   尚未收录的「中文源串 → English」对。
   - 「中文 · English」「English · 中文」「English 中文」双语串取其英文部分。
   - 不重复 dict.ts / group-a.ts 已有 key（如「波动率过滤」「？」已在 A 组）。
   - 为避免含空格 / 标点 / · / → / % / ？ / 、/ ，/ 括号 的 key 触发 TS 语法
     错误，所有 key 一律双引号包裹。
   ========================================================================= */
export const GROUP_B: Record<string, string> = {
  /* ---- 通用动作 / 短标签 ---- */
  "添加": "Add",
  "+ 添加": "+ Add",
  "添加交易所": "Add exchange",
  "重启": "Restart",
  "紧急停止": "Emergency Stop",
  "Emergency Stop 紧急停止": "Emergency Stop",
  "删除 Bot": "Delete Bot",
  "创建 Bot": "Create Bot",
  "创建 Bot ✓": "Create Bot ✓",
  "切换实盘 →": "Switch to Live →",
  "← 上一步": "← Back",
  "下一步 →": "Next →",
  "查看全部交易 →": "View all trades →",
  "高级设置 →": "Advanced →",
  "搜索 Bot…": "Search bots…",
  "搜索操作者 / 对象 / IP / 事件 ID…": "Search actor / object / IP / event ID…",
  "保存参数": "Save params",
  "保存规则": "Save rules",
  "清除全部": "Clear all",
  "清除全部 Bot 与策略": "Clear all bots & strategies",
  "清除全部 Bot 与策略？": "Clear all bots & strategies?",
  "清除行情缓存": "Clear market cache",
  "清除行情缓存？": "Clear market cache?",
  "我已知晓，切换实盘": "I understand, switch to live",

  /* ---- Bots 列表页 ---- */
  "统一管理交易机器人，从模拟盘到实盘执行全流程可追踪":
    "Manage all trading bots — fully traceable from dry-run to live execution",
  "每个 Bot 独立容器与配置，由平台统一编排。切换实盘需完成 Dry-run、通过风控检查并确认风险声明。紧急停止按钮在 Bot 详情页固定展示。":
    "Each bot runs in its own container and config, orchestrated by the platform. Switching to live requires a completed dry-run, passing risk checks and confirming the risk disclosure. The emergency-stop button is pinned on the bot detail page.",
  "Active Bots · 运行中": "Active Bots",
  "Open Trades · 持仓": "Open Trades",
  "Today PnL · 今日": "Today PnL",
  "Risk Blocks · 风控拦截": "Risk Blocks",
  "均值回归 · 5m/15m · 回测 +11.2%": "Mean reversion · 5m/15m · backtest +11.2%",
  "突破 · 1h/4h · 回测 +24.6%": "Breakout · 1h/4h · backtest +24.6%",
  "趋势跟踪 · 15m/1h · 回测 +18.4%": "Trend following · 15m/1h · backtest +18.4%",
  "正在重启": "Restarting",
  "已启动 · Dry-run": "Started · Dry-run",
  "已暂停": "Paused",
  "已删除": "Deleted",
  "已紧急停止": "Emergency-stopped",

  /* ---- Bot 详情页 ---- */
  "Bot ID: bot_7f3a · 容器 running": "Bot ID: bot_7f3a · container running",
  "Strategy Config · 策略配置": "Strategy Config",
  "Open Positions · 当前持仓": "Open Positions",
  "Recent Trades · 最近交易": "Recent Trades",
  "Bot Risk · 机器人风控": "Bot Risk",
  "Bot Settings · 设置": "Bot Settings",
  "Danger Zone · 危险操作": "Danger Zone",
  "Freqtrade Logs · 原始日志": "Freqtrade Logs",
  "AI Summary · 投研摘要": "AI Summary",
  "Signal Alignment · 信号一致性": "Signal Alignment",
  "Risk Summary · 风险摘要": "Risk Summary",
  "8 个 Agent 协作 · 默认模板": "8 agents collaborating · default template",
  "BTC 维持上升趋势，动量短期走弱。当前 Bot 持仓方向与 AI 判断一致；若价格跌破 66,500，建议触发止损并暂停新开仓。":
    "BTC holds its uptrend with short-term momentum fading. The bot's current position aligns with the AI view; if price breaks below 66,500, trigger the stop-loss and pause new entries.",
  "该 Bot 当前持仓与 AI 趋势判断一致，建议维持。":
    "The bot's current position aligns with the AI trend view — hold.",
  "生成 Bot 风险评估摘要": "Generate bot risk-assessment summary",
  "Bot 名称": "Bot name",
  "Bot 当前方向": "Bot current side",
  "策略信号": "Strategy signal",
  "建议动作": "Suggested action",
  "风险等级": "Risk level",
  "一致": "Aligned",
  "维持 · 关注 66.5K": "Hold · watch 66.5K",
  "编辑策略参数": "Edit strategy params",
  "编辑风控规则": "Edit risk rules",
  "策略参数已更新": "Strategy parameters updated",
  "风控规则已更新 · 已下发全部 Bot": "Risk rules updated · pushed to all bots",
  "持仓时长": "Hold time",
  "折合 USDT": "in USDT",

  /* ---- Bot 详情：危险操作弹窗 ---- */
  "将以 Dry-run 模拟盘模式启动该机器人。":
    "Starts this bot in Dry-run paper-trading mode.",
  "将暂停该机器人，当前持仓保持不变，可随时恢复。":
    "Pauses this bot; open positions are unchanged and can resume anytime.",
  "将重启该机器人容器，短暂中断后恢复运行。":
    "Restarts this bot's container — a brief interruption, then resumes.",
  "将立即停止该机器人并挂起全部持仓与挂单。紧急停止用于风险事件，请确认。":
    "Immediately stops this bot and suspends all positions and open orders. Emergency stop is for risk events — please confirm.",
  "将停止容器并永久删除该 Bot 的配置与数据，操作不可撤销。":
    "Stops the container and permanently deletes this bot's config and data. This cannot be undone.",

  /* ---- Risk Center 风控中心 ---- */
  "Risk Center 风控中心": "Risk Center",
  "将风险约束置于收益追求之前 · 多层风控拦截":
    "Risk constraints before return-seeking · multi-layer risk blocks",
  "风控始终优先：触发硬性限额将自动拦截订单或停机。":
    "Risk always comes first: hitting a hard limit automatically blocks orders or halts the bot.",
  "Overall Risk · 总体风险": "Overall Risk",
  "Risk Events · 触发记录": "Risk Events",
  "Risk Rules · 风控规则": "Risk Rules",
  "Risk Status · 风险": "Risk Status",
  "系统正常 · Normal": "System Normal",
  "0 待处理告警": "0 pending alerts",
  "全部正常": "All normal",
  "总敞口": "Total exposure",
  "账户回撤": "Account drawdown",
  "连续亏损": "Losing streak",
  "风控规则": "Risk rules",
  "风控规则已更新": "Risk rules updated",
  "对象": "Object",
  "结果": "Result",
  "允许": "Allow",
  "单笔最大仓位": "Max position per trade",
  "单笔最大仓位 %": "Max position per trade %",
  "单日最大亏损": "Max daily loss",
  "单日亏损": "Daily loss",
  "每日亏损上限 %": "Daily loss cap %",
  "最大回撤 %": "Max drawdown %",
  "最大杠杆": "Max leverage",
  "连亏冷却次数": "Losing-streak cooldown count",
  "冷却时长 (h)": "Cooldown (h)",
  "连续亏损冷却": "Losing-streak cooldown",
  "冷却 / 回撤": "Cooldown / drawdown",
  "仓位 / 最大持仓": "Position / max holding",
  "当前 / 限额": "Current / limit",
  "仅在 AI 信号置信度 ≥ 0.65 时允许开仓。":
    "Only allow entries when AI signal confidence ≥ 0.65.",
  "波动异常时降低仓位。": "Reduce position size on abnormal volatility.",
  "连亏 3 次后暂停 6 小时。": "Pause for 6 hours after 3 consecutive losses.",
  "重大事件前禁止开仓。": "Block new entries ahead of major events.",
  "API 异常或交易所延迟时自动停止 Bot。":
    "Automatically stop the bot on API errors or exchange latency.",
  "交易所延迟或 API 异常时停止。":
    "Stop on exchange latency or API anomalies.",
  "高风险告警始终静态可见，不依赖动画呈现。所有下单与切换实盘前必须经过风控服务评估；触发硬性限额将自动拦截订单或停止策略。":
    "High-risk alerts are always statically visible and do not rely on animation. Every order and every switch to live must pass risk-service evaluation; hitting a hard limit automatically blocks the order or stops the strategy.",
  "调整后对全部 Bot 即时生效": "Changes apply to all bots immediately",
  "参数修改影响实盘行为 · 需二次确认": "Param changes affect live behavior · second confirmation required",
  "参数修改需二次确认": "Param changes require a second confirmation",

  /* ---- Risk Center：风控规则名 / 类别 ---- */
  "AI 信号过滤": "AI signal filter",
  "新闻风险过滤": "News risk filter",
  "流动性过滤": "Liquidity filter",
  "异常自动停机": "Auto-halt on anomaly",
  "API 异常自动停机": "Auto-halt on API anomaly",
  "止损 / 移动止损": "Stop-loss / trailing stop",

  /* ---- 交易所账户 ---- */
  "交易所 API Key 管理 · 加密存储、权限检测":
    "Exchange API key management · encrypted storage, permission checks",
  "支持 Binance / Bybit，OKX 即将开放。API Key 加密存储。":
    "Supports Binance / Bybit; OKX coming soon. API keys are stored encrypted.",
  "API Key 加密存储 · 建议关闭提现权限并启用 IP 白名单":
    "API keys are stored encrypted · disable withdrawal permission and enable an IP allowlist",
  "API Key 加密存储且不明文显示。强烈建议关闭提现权限、开启 IP 白名单并仅授予交易权限。检测到提现权限开启时，平台将阻止启用实盘。":
    "API keys are stored encrypted and never shown in plain text. We strongly recommend disabling withdrawal permission, enabling an IP allowlist and granting trade permission only. If withdrawal permission is detected, the platform will block enabling live trading.",
  "Binance Futures · 合约": "Binance Futures",
  "Binance Futures · 默认": "Binance Futures · default",
  "OKX（即将开放）": "OKX (coming soon)",
  "交易所": "Exchange",
  "交易所 / 模式": "Exchange / mode",
  "交易所已添加": "Exchange added",
  "已连接交易所": "Connected exchange",
  "已设为默认交易所": "Set as default exchange",
  "默认交易所": "Default exchange",
  "账户名称": "Account name",
  "例如 主账户": "e.g. Main account",
  "粘贴 API Key": "Paste API key",
  "粘贴 Secret": "Paste Secret",
  "IP 白名单": "IP allowlist",
  "IP 白名单（可选）": "IP allowlist (optional)",
  "权限检查": "Permission check",
  "权限详情": "Permission details",
  "连接正常 · 权限安全": "Connection OK · permissions safe",
  "连接正常 · 权限已校验": "Connection OK · permissions verified",
  "提现 Withdraw": "Withdraw",
  "均未开启提现": "Withdrawal disabled on all",
  "余额已同步": "Balance synced",
  "最近同步": "Last sync",
  "读取余额": "Read balance",
  "现货 / 合约交易": "Spot / futures trading",
  "支持多空与杠杆": "Supports long/short and leverage",
  "仅做多、无杠杆": "Long-only, no leverage",

  /* ---- Settings 设置 ---- */
  "Settings 设置": "Settings",
  "平台配置 · LLM 模型 · 外观与数据": "Platform config · LLM models · appearance & data",
  "Model Gateway · 模型网关": "Model Gateway",
  "模型网关连接正常 · 142ms": "Model gateway connected · 142ms",
  "分析模型 Model": "Analysis model",
  "LLM 模型": "LLM model",
  "claude-sonnet (推荐)": "claude-sonnet (recommended)",
  "本地 / 自托管": "Local / self-hosted",
  "TradingAgents 多智能体分析所使用的语言模型配置。建议使用低温度以提升判断稳定性。":
    "Language-model configuration used by TradingAgents multi-agent analysis. A low temperature is recommended for more stable judgments.",
  "Prompt 模板": "Prompt templates",
  "Prompt 模板 · Templates": "Prompt Templates",
  "分析次数": "Analyses",
  "Tokens 消耗": "Tokens used",
  "用量 · Usage (本月)": "Usage (this month)",
  "偏好设置 · Preferences": "Preferences",
  "外观": "Appearance",
  "主题 · Theme": "Theme",
  "配色模式": "Color scheme",
  "深色金融科技风（推荐用于数据密集界面）。":
    "Dark fintech style (recommended for data-dense interfaces).",
  "品牌强调色 Accent": "Brand accent",
  "用于关键按钮与高亮状态。": "Used for key buttons and highlighted states.",
  "信息密度": "Information density",
  "紧凑模式可在一屏展示更多数据。": "Compact mode fits more data on one screen.",
  "舒适": "Comfortable",
  "标准": "Standard",
  "紧凑": "Compact",
  "界面语言": "Interface language",
  "简体中文": "Simplified Chinese",
  "跟随系统": "Follow system",
  "行为 · Behavior": "Behavior",
  "实盘操作二次确认": "Second confirmation for live actions",
  "启动实盘、修改参数、紧急停止前要求确认。":
    "Require confirmation before going live, changing parameters or emergency-stopping.",
  "显示风险提示横幅": "Show risk banner",
  "在交易相关页面顶部展示风险声明。":
    "Show a risk disclosure at the top of trading-related pages.",
  "减弱动效": "Reduce motion",
  "关闭页面转场与微交互动画（无障碍）。":
    "Disable page transitions and micro-interaction animations (accessibility).",
  "数据 · Data": "Data",
  "审计日志保留": "Audit log retention",
  "交易操作审计日志保留时长。": "How long trade-action audit logs are kept.",
  "导出交易记录": "Export trades",
  "下载全部交易与回测数据（CSV / JSON）。":
    "Download all trade and backtest data (CSV / JSON).",
  "清除本地缓存的 K 线与指标数据。":
    "Clear locally cached candlestick and indicator data.",
  "设置已保存": "Settings saved",
  "行情缓存已清除": "Market cache cleared",
  "已开始导出 · 数据将打包下载": "Export started · data will be packaged for download",
  "审计日志导出中 · 将打包为 CSV": "Exporting audit log · will be packaged as CSV",

  /* ---- Settings / 危险操作弹窗正文 ---- */
  "清除本地缓存的 K 线与指标数据，下次访问会重新拉取。":
    "Clears locally cached candlestick and indicator data; it will be re-fetched on next visit.",
  "将清除本地缓存的 K 线与指标数据，下次访问会重新拉取。":
    "Clears locally cached candlestick and indicator data; it will be re-fetched on next visit.",
  "永久删除所有机器人与策略配置，不可撤销。":
    "Permanently deletes all bots and strategy configs. This cannot be undone.",
  "将永久删除所有机器人与策略配置，此操作不可撤销。":
    "Permanently deletes all bots and strategy configs. This cannot be undone.",
  "将移除该交易所连接与已加密的 API Key，使用它的机器人将无法继续交易。":
    "Removes this exchange connection and its encrypted API key; bots using it can no longer trade.",
  "已清除全部 Bot 与策略": "All bots & strategies cleared",

  /* ---- 审计日志 ---- */
  "Audit Log 审计日志": "Audit Log",
  "全平台操作审计 · 交易 / 风控 / 实盘 / 安全 · 不可篡改记录":
    "Platform-wide audit · trade / risk / live / security · tamper-proof records",
  "Append-only 不可篡改": "Append-only, tamper-proof",
  "仅追加（append-only）": "Append-only",
  "审计日志为": "The audit log is",
  "记录，每条事件均带链式签名哈希，不可被编辑或删除。所有交易、实盘切换、风控与安全相关操作均强制记录，保留期可在「设置 · 数据」中配置。":
    ", where every event carries a chained signature hash and cannot be edited or deleted. All trade, live-switch, risk and security actions are recorded by force, and the retention period is configurable under Settings · Data.",
  "Events Today · 今日事件": "Events Today",
  "Auth Events · 认证": "Auth Events",
  "Live-mode 实盘操作": "Live-mode actions",
  "已校验完整性": "Integrity verified",
  "链式签名": "Chained signature",
  "事件 ID": "Event ID",
  "操作者": "Actor",
  "角色": "Role",
  "来源 IP": "Source IP",
  "类别": "Category",
  "订单 / 实盘切换被拦截": "Order / live-switch blocked",
  "登录 / 2FA / OAuth 绑定": "Login / 2FA / OAuth binding",

  /* ---- 创建 Bot 向导 ---- */
  "配置交易机器人 · 默认以 Dry-run 模拟盘创建":
    "Configure a trading bot · created as Dry-run paper trading by default",
  "新建机器人默认进入模拟盘模式。": "New bots start in paper-trading mode by default.",
  "默认以 Dry-run 创建 Bot": "Bots are created in Dry-run by default",
  "步骤": "Step",
  "基本信息 · Basics": "Basics",
  "选择策略 · Strategy": "Strategy",
  "交易对与参数 · Pairs & Params": "Pairs & Params",
  "运行模式 · Run Mode": "Run Mode",
  "确认启动 · Review": "Review",
  "为机器人命名并选择交易所账户与运行模式。":
    "Name the bot and pick its exchange account and run mode.",
  "选择一个可执行策略，机器人将严格按规则执行。":
    "Pick an executable strategy; the bot will follow its rules strictly.",
  "选择交易对并设置仓位与执行参数。":
    "Choose trading pairs and set position and execution parameters.",
  "确认配置并以 Dry-run 模拟盘创建机器人。":
    "Confirm the configuration and create the bot in Dry-run paper trading.",
  "基本信息": "Basics",
  "运行模式": "Run mode",
  "交易模式 · Trade Mode": "Trade Mode",
  "交易对 · Pair List": "Pair List",
  "仅技术指标与价格结构": "Technical indicators and price structure only",
  "杠杆": "Leverage",
  "计价货币": "Quote currency",
  "已创建 ✓": "Created ✓",

  /* ---- 实盘切换流程 ---- */
  "Live 实盘": "Live",
  "允许实盘 Live Mode": "Allow Live Mode",
  "切换到实盘 Live Mode？": "Switch to Live Mode?",
  "实盘将产生真实订单与资金风险。需完成回测、通过风控检查并确认风险声明后方可开启。":
    "Live trading places real orders and carries real capital risk. It can only be enabled after a completed backtest, passing risk checks and confirming the risk disclosure.",
  "需完成回测、风控检查并二次确认。当前未启用。":
    "Requires a completed backtest, risk checks and a second confirmation. Currently disabled.",
  "需完成至少一次回测、通过风控检查、确认 API 权限与风险声明后方可开启 Live Mode。":
    "Live Mode can only be enabled after at least one backtest, passing risk checks, and confirming API permissions and the risk disclosure.",
  "创建，切换实盘需另行通过风控检查与二次确认。":
    "Created — switching to live still requires passing risk checks and a second confirmation.",
  "已提交实盘切换 · 等待风控与 2FA 确认": "Live switch submitted · awaiting risk and 2FA confirmation",
  "当前为 Dry-run 模拟盘 · 切换实盘需强确认": "Currently Dry-run paper trading · switching to live needs strong confirmation",
  "需 2FA + 风控确认": "Needs 2FA + risk confirmation",
  "需回测 + 风控 + 授权": "Needs backtest + risk + authorization",
  "需强确认": "Strong confirmation required",
  "无真实资金风险": "No real capital risk",
  "我已阅读并理解：加密资产交易具有较高风险，本平台不构成投资建议、不保证收益。当前以":
    "I have read and understand: crypto trading carries significant risk, and this platform is not investment advice and does not guarantee returns. Currently in ",

  /* ---- 时区 / 货币 / 数值 ---- */
  "时区": "Timezone",
  "UTC+8 北京": "UTC+8 Beijing",
  "价值": "Value",
  "余额": "Balance",
  "合计": "Total",
  "总余额 · Total": "Total Balance",

  /* ---- 报告类型 / 摘要标签 ---- */
  "综合市场分析 · Full Analysis": "Full Analysis",
  "技术面分析 · Technical Only": "Technical Only",
  "AI 综合建议": "AI recommendation",
  "解释回测结果与改进建议": "Explain backtest results and improvement suggestions",
  "回测复盘 · Backtest Review": "Backtest Review",

  /* ---- 持仓 / 交易摘要 ---- */
  "Trade History · 交易记录": "Trade History",
  "Equity Curve · 权益曲线": "Equity Curve",
  "2 个 · 敞口 $30,874": "2 · exposure $30,874",
  "128 笔 · 胜率 57%": "128 trades · win rate 57%",
  "今日收益": "Today's return",
  "今日亏损": "Today's loss",
  "未实现": "Unrealized",

  /* ---- 时间 / 风险声明 ---- */
  "2 分钟前": "2 minutes ago",
  "较昨日": "vs yesterday",
  "日亏 3% · 回撤 10% · 杠杆 3x": "Daily loss 3% · drawdown 10% · leverage 3x",

  /* ---- 状态值 / 通知补充 ---- */
  "已禁用": "Disabled",
  "Telegram 通知": "Telegram notifications",
  "订单成交、止损触发、每日报告推送到 Telegram。":
    "Order fills, stop-loss triggers and daily reports are pushed to Telegram.",
};
