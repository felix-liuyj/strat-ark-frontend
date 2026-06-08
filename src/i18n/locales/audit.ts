/* =========================================================================
   Audit Log 审计日志页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key
   文案，互不引用。通用项复用 common.*（common.exportCsv / th.time / status.*），
   不在此重复登记。mono 代码 / Request ID / 哈希 / 纯数字 / 交易对 / 邮箱 /
   dry_run 等技术值不译，由调用处直接渲染原值，故不入此表。见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    /* ---- Topbar ---- */
    "audit.title": "审计日志",
    "audit.subtitle": "全平台操作审计 · 交易 / 风控 / 实盘 / 安全 · 不可篡改记录",
    "audit.appendOnly": "仅追加 · 不可篡改",
    "audit.exportingToast": "审计日志导出中 · 将打包为 CSV",

    /* ---- KPI 指标卡 ---- */
    "audit.kpiEventsToday": "今日事件",
    "audit.kpiVsYesterday": "较昨日",
    "audit.kpiLiveMode": "实盘操作",
    "audit.kpiNeed2fa": "需 2FA + 风控确认",
    "audit.kpiRiskBlocks": "风控拦截",
    "audit.kpiBlockedDesc": "订单 / 实盘切换被拦截",
    "audit.kpiAuthEvents": "认证事件",
    "audit.kpiAuthDesc": "登录 / 2FA / OAuth 绑定",

    /* ---- 工具栏 / 表头 ---- */
    "audit.searchPh": "搜索操作者 / 对象 / IP / 事件 ID…",
    "audit.today": "今日",
    "audit.thActor": "操作者",
    "audit.thRole": "角色",
    "audit.thCategory": "类别",
    "audit.thAction": "操作",
    "audit.thTarget": "对象",
    "audit.thResult": "结果",
    "audit.thSourceIp": "来源 IP",

    /* ---- 详情行：链式签名 ---- */
    "audit.eventId": "事件 ID",
    "audit.chainedSig": "链式签名",
    "audit.integrityVerified": "已校验完整性",

    /* ---- 底部风险声明 ---- */
    "audit.noteIsAppendOnlyLead": "审计日志为",
    "audit.noteAppendOnly": "仅追加",
    "audit.noteRest":
      "记录，每条事件均带链式签名哈希，不可被编辑或删除。所有交易、实盘切换、风控与安全相关操作均强制记录，保留期可在「设置 · 数据」中配置。",

    /* ---- 角色标签（roleLabel） ---- */
    "audit.roleAdmin": "管理员",
    "audit.roleSystem": "系统",
    "audit.roleUser": "用户",

    /* ---- 类别标签（CAT） ---- */
    "audit.catLive": "实盘切换",
    "audit.catRisk": "风控",
    "audit.catTrade": "交易",
    "audit.catBot": "机器人控制",
    "audit.catStrategy": "策略",
    "audit.catSecurity": "安全",
    "audit.catSystem": "系统",
    "audit.catAuth": "认证",

    /* ---- 结果标签（RES） ---- */
    "audit.resOk": "成功",
    "audit.resBlocked": "已拦截",
    "audit.resFail": "失败",
    "audit.resPending": "待确认",

    /* ---- 类别筛选 chip（CAT_FILTERS，部分与 CAT 同义另列） ---- */
    "audit.filterSecurity": "安全 / API 密钥",

    /* ---- 元数据字段标签（META_LABELS） ---- */
    "audit.metaReason": "原因",
    "audit.metaRule": "规则",
    "audit.metaBefore": "变更前",
    "audit.metaAfter": "变更后",
    "audit.metaAction": "动作",
    "audit.metaBot": "机器人",
    "audit.metaMode": "模式",
    "audit.metaStrategy": "策略",
    "audit.metaExchange": "交易所",
    "audit.metaTimeframe": "周期",
    "audit.metaReport": "报告",
    "audit.metaConfidence": "置信度",
    "audit.metaDecision": "结论",
    "audit.metaLatency": "耗时",
    "audit.metaSize": "数量",
    "audit.metaPnl": "盈亏",
    "audit.metaPrice": "价格",
    "audit.metaField": "字段",
    "audit.metaApproval": "审批",
    "audit.metaScope": "权限",
    "audit.metaProvider": "提供方",
    "audit.metaDevice": "设备",
    "audit.metaSession": "会话",
    "audit.metaEmail": "邮箱",
    "audit.metaRequestId": "请求 ID",
    "audit.metaTokens": "令牌",
    "audit.metaApiKey": "API 密钥",
    "audit.metaService": "服务",
    "audit.metaNamespace": "命名空间",
    "audit.metaReplicas": "副本",
    "audit.metaImage": "镜像",
    "audit.metaStreak": "连亏",
    "audit.metaCooldown": "冷却",
    "audit.metaEquity": "权益",
    "audit.metaMethod": "方式",
    "audit.metaAttempts": "尝试",
    "audit.metaStopped": "已停止",
    "audit.metaTrigger": "触发",
    "audit.metaVersion": "版本",

    /* ---- 条目：action（操作）---- */
    "audit.actLiveMode": "切换实盘模式",
    "audit.actAutoBlockOrder": "自动拦截订单",
    "audit.actStartBot": "启动机器人",
    "audit.actTaAnalysisDone": "TradingAgents 分析任务完成",
    "audit.actManualClose": "手动平仓",
    "audit.actEditStrategyParams": "修改策略参数",
    "audit.actApiPlaceOrder": "API 下单",
    "audit.actLoginGoogle": "登录成功 (Google OAuth)",
    "audit.actBindThirdParty": "绑定第三方账号",
    "audit.actRestartService": "重启服务",
    "audit.actStreakCooldown": "连亏冷却触发",
    "audit.actRevokeApiKey": "撤销 API 密钥",
    "audit.actUpdateRiskRule": "更新风控规则",
    "audit.actGenDailyReport": "生成每日报告",
    "audit.act2faFailed": "2FA 验证失败",
    "audit.actEmergencyStopAll": "紧急停止全部",
    "audit.actApplyStrategy": "应用策略到机器人",
    "audit.actTaApiScale": "TradingAgents API 服务扩容",

    /* ---- 条目：target（对象）含中文部分 ---- */
    "audit.tgtAllRunningBots": "所有运行中机器人",
    "audit.tgtDailyReport": "2026-06-05 日报",
    "audit.tgtEthLong31": "ETH/USDT · 多头 3.1",
    "audit.tgtSolShort": "SOL/USDT · 空头",
    "audit.tgtBtcLong": "BTC/USDT · 多头",
    "audit.tgtRsiToEthMeanRev": "RSI-BB v3 应用到 ETH 均值回归",

    /* ---- 条目：meta 值（含中文） ---- */
    "audit.mvUnrealizedOverLimit": "未实现盈亏 > 单日亏损限额 3%",
    "audit.mvExposureOverThreshold": "单币种敞口 5.1% > 阈值 5%",
    "audit.mvNeedsReview": "需复核",
    "audit.mvUserRevoked": "用户主动撤销",
    "audit.mvStreak3": "3 连亏",
    "audit.mvReplicas2To4": "2 到 4",

    /* ---- 后端契约：类别枚举（AuditCategory） ---- */
    "audit.categoryAuth": "认证",
    "audit.categoryBot": "机器人",
    "audit.categoryStrategy": "策略",
    "audit.categorySignal": "信号",
    "audit.categoryRisk": "风控",
    "audit.categoryEngine": "引擎",
    "audit.categoryExchange": "交易所",
    "audit.categorySubscription": "订阅",
    "audit.categorySettings": "设置",
    "audit.categorySystem": "系统",

    /* ---- 后端契约：结果状态（AuditStatus） ---- */
    "audit.statusSuccess": "成功",
    "audit.statusFailed": "失败",

    /* ---- 后端契约：角色筛选（actorType） ---- */
    "audit.roleAll": "全部角色",

    /* ---- KPI（getAuditKpi） ---- */
    "audit.kpiTotalEvents": "事件总数",
    "audit.kpiTotalDesc": "全部审计记录",
    "audit.kpiBlocked": "失败 / 拦截",
    "audit.kpiBlockedEvents": "失败状态事件",
    "audit.kpiAdminEvents": "管理员操作",
    "audit.kpiAdminDesc": "管理员发起的事件",
    "audit.kpiSystemEvents": "系统事件",
    "audit.kpiSystemDesc": "系统 / 自动化发起",

    /* ---- 详情行：元数据字段标签 ---- */
    "audit.detailEndpoint": "接口",
    "audit.detailMethod": "方法",
    "audit.detailUserAgent": "User-Agent",
    "audit.detailErrorMessage": "错误信息",
    "audit.detailResource": "资源",
    "audit.detailResourceId": "资源 ID",
    "audit.detailActorId": "操作者 ID",
    "audit.prevSignature": "前序签名",
    "audit.signature": "本条签名",
    "audit.noDetails": "无附加元数据",

    /* ---- 验链 / 导出 ---- */
    "audit.verifyChain": "校验签名链",
    "audit.verifyValid": "签名链完整，校验通过",
    "audit.verifyBroken": "签名链校验失败",
    "audit.exportJson": "导出 JSON",
    "audit.exportedToast": "审计记录已导出",

    /* ---- 分页 ---- */
    "audit.pagePrev": "上一页",
    "audit.pageNext": "下一页",
    "audit.pageInfo": "页码",
  },
  en: {
    /* ---- Topbar ---- */
    "audit.title": "Audit Log",
    "audit.subtitle": "Platform-wide audit · trade / risk / live / security · tamper-proof records",
    "audit.appendOnly": "Append-only, tamper-proof",
    "audit.exportingToast": "Exporting audit log · will be packaged as CSV",

    /* ---- KPI 指标卡 ---- */
    "audit.kpiEventsToday": "Events Today",
    "audit.kpiVsYesterday": "vs yesterday",
    "audit.kpiLiveMode": "Live-mode actions",
    "audit.kpiNeed2fa": "Needs 2FA + risk confirmation",
    "audit.kpiRiskBlocks": "Risk Blocks",
    "audit.kpiBlockedDesc": "Order / live-switch blocked",
    "audit.kpiAuthEvents": "Auth Events",
    "audit.kpiAuthDesc": "Login / 2FA / OAuth binding",

    /* ---- 工具栏 / 表头 ---- */
    "audit.searchPh": "Search actor / object / IP / event ID…",
    "audit.today": "Today",
    "audit.thActor": "Actor",
    "audit.thRole": "Role",
    "audit.thCategory": "Category",
    "audit.thAction": "Action",
    "audit.thTarget": "Object",
    "audit.thResult": "Result",
    "audit.thSourceIp": "Source IP",

    /* ---- 详情行：链式签名 ---- */
    "audit.eventId": "Event ID",
    "audit.chainedSig": "Chained signature",
    "audit.integrityVerified": "Integrity verified",

    /* ---- 底部风险声明 ---- */
    "audit.noteIsAppendOnlyLead": "The audit log is",
    "audit.noteAppendOnly": "Append-only",
    "audit.noteRest":
      ", where every event carries a chained signature hash and cannot be edited or deleted. All trade, live-switch, risk and security actions are recorded by force, and the retention period is configurable under Settings · Data.",

    /* ---- 角色标签（roleLabel） ---- */
    "audit.roleAdmin": "Admin",
    "audit.roleSystem": "System",
    "audit.roleUser": "User",

    /* ---- 类别标签（CAT） ---- */
    "audit.catLive": "Live switch",
    "audit.catRisk": "Risk",
    "audit.catTrade": "Trade",
    "audit.catBot": "Bot control",
    "audit.catStrategy": "Strategy",
    "audit.catSecurity": "Security",
    "audit.catSystem": "System",
    "audit.catAuth": "Auth",

    /* ---- 结果标签（RES） ---- */
    "audit.resOk": "Success",
    "audit.resBlocked": "Blocked",
    "audit.resFail": "Failed",
    "audit.resPending": "Pending",

    /* ---- 类别筛选 chip（CAT_FILTERS） ---- */
    "audit.filterSecurity": "Security / API Key",

    /* ---- 元数据字段标签（META_LABELS） ---- */
    "audit.metaReason": "Reason",
    "audit.metaRule": "Rule",
    "audit.metaBefore": "Before",
    "audit.metaAfter": "After",
    "audit.metaAction": "Action",
    "audit.metaBot": "Bot",
    "audit.metaMode": "Mode",
    "audit.metaStrategy": "Strategy",
    "audit.metaExchange": "Exchange",
    "audit.metaTimeframe": "Timeframe",
    "audit.metaReport": "Report",
    "audit.metaConfidence": "Confidence",
    "audit.metaDecision": "Decision",
    "audit.metaLatency": "Latency",
    "audit.metaSize": "Size",
    "audit.metaPnl": "PnL",
    "audit.metaPrice": "Price",
    "audit.metaField": "Field",
    "audit.metaApproval": "Approval",
    "audit.metaScope": "Scope",
    "audit.metaProvider": "Provider",
    "audit.metaDevice": "Device",
    "audit.metaSession": "Session",
    "audit.metaEmail": "Email",
    "audit.metaRequestId": "Request ID",
    "audit.metaTokens": "Tokens",
    "audit.metaApiKey": "API key",
    "audit.metaService": "Service",
    "audit.metaNamespace": "Namespace",
    "audit.metaReplicas": "Replicas",
    "audit.metaImage": "Image",
    "audit.metaStreak": "Losing streak",
    "audit.metaCooldown": "Cooldown",
    "audit.metaEquity": "Equity",
    "audit.metaMethod": "Method",
    "audit.metaAttempts": "Attempts",
    "audit.metaStopped": "Stopped",
    "audit.metaTrigger": "Trigger",
    "audit.metaVersion": "Version",

    /* ---- 条目：action（操作）---- */
    "audit.actLiveMode": "Switch to Live Mode",
    "audit.actAutoBlockOrder": "Auto-blocked order",
    "audit.actStartBot": "Start bot",
    "audit.actTaAnalysisDone": "TradingAgents analysis completed",
    "audit.actManualClose": "Manual close",
    "audit.actEditStrategyParams": "Edit strategy parameters",
    "audit.actApiPlaceOrder": "API order placed",
    "audit.actLoginGoogle": "Login successful (Google OAuth)",
    "audit.actBindThirdParty": "Link third-party account",
    "audit.actRestartService": "Restart service",
    "audit.actStreakCooldown": "Losing-streak cooldown triggered",
    "audit.actRevokeApiKey": "Revoke API Key",
    "audit.actUpdateRiskRule": "Update risk rule",
    "audit.actGenDailyReport": "Generate daily report",
    "audit.act2faFailed": "2FA verification failed",
    "audit.actEmergencyStopAll": "Emergency stop all",
    "audit.actApplyStrategy": "Apply strategy to bot",
    "audit.actTaApiScale": "TradingAgents API service scaled up",

    /* ---- 条目：target（对象）含中文部分 ---- */
    "audit.tgtAllRunningBots": "All running bots",
    "audit.tgtDailyReport": "2026-06-05 daily report",
    "audit.tgtEthLong31": "ETH/USDT · Long 3.1",
    "audit.tgtSolShort": "SOL/USDT · Short",
    "audit.tgtBtcLong": "BTC/USDT · Long",
    "audit.tgtRsiToEthMeanRev": "RSI-BB v3 applied to ETH Mean Rev",

    /* ---- 条目：meta 值（含中文） ---- */
    "audit.mvUnrealizedOverLimit": "Unrealized PnL > daily loss limit 3%",
    "audit.mvExposureOverThreshold": "Single-asset exposure 5.1% > threshold 5%",
    "audit.mvNeedsReview": "Needs review",
    "audit.mvUserRevoked": "Revoked by user",
    "audit.mvStreak3": "3-loss streak",
    "audit.mvReplicas2To4": "2 to 4",

    /* ---- 后端契约：类别枚举（AuditCategory） ---- */
    "audit.categoryAuth": "Auth",
    "audit.categoryBot": "Bot",
    "audit.categoryStrategy": "Strategy",
    "audit.categorySignal": "Signal",
    "audit.categoryRisk": "Risk",
    "audit.categoryEngine": "Engine",
    "audit.categoryExchange": "Exchange",
    "audit.categorySubscription": "Subscription",
    "audit.categorySettings": "Settings",
    "audit.categorySystem": "System",

    /* ---- 后端契约：结果状态（AuditStatus） ---- */
    "audit.statusSuccess": "Success",
    "audit.statusFailed": "Failed",

    /* ---- 后端契约：角色筛选（actorType） ---- */
    "audit.roleAll": "All roles",

    /* ---- KPI（getAuditKpi） ---- */
    "audit.kpiTotalEvents": "Total Events",
    "audit.kpiTotalDesc": "All audit records",
    "audit.kpiBlocked": "Failed / Blocked",
    "audit.kpiBlockedEvents": "Failed-status events",
    "audit.kpiAdminEvents": "Admin Actions",
    "audit.kpiAdminDesc": "Events initiated by admins",
    "audit.kpiSystemEvents": "System Events",
    "audit.kpiSystemDesc": "System / automation initiated",

    /* ---- 详情行：元数据字段标签 ---- */
    "audit.detailEndpoint": "Endpoint",
    "audit.detailMethod": "Method",
    "audit.detailUserAgent": "User-Agent",
    "audit.detailErrorMessage": "Error message",
    "audit.detailResource": "Resource",
    "audit.detailResourceId": "Resource ID",
    "audit.detailActorId": "Actor ID",
    "audit.prevSignature": "Previous signature",
    "audit.signature": "Signature",
    "audit.noDetails": "No additional metadata",

    /* ---- 验链 / 导出 ---- */
    "audit.verifyChain": "Verify chain",
    "audit.verifyValid": "Signature chain intact",
    "audit.verifyBroken": "Signature chain broken",
    "audit.exportJson": "Export JSON",
    "audit.exportedToast": "Audit records exported",

    /* ---- 分页 ---- */
    "audit.pagePrev": "Previous",
    "audit.pageNext": "Next",
    "audit.pageInfo": "Page",
  },
} as const;
