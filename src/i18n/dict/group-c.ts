/* =========================================================================
   C 组页面 i18n 词典：engine-management（引擎管理）页用到、且基础词典
   dict.ts 与 A 组 group-a.ts / B 组 group-b.ts 尚未收录的「中文源串 → English」对。
   - 「中文 · English」「English · 中文」双语串由 i18n.ts autoSplit 兜底，不在此登记。
   - 不重复 dict.ts / group-a.ts / group-b.ts 已有 key。
   - 为避免含空格 / 标点 / · / → / % / ／ 的 key 触发 TS 语法错误，
     所有 key 一律双引号包裹。
   ========================================================================= */
export const GROUP_C: Record<string, string> = {
  /* ---- 顶栏 / 集群条 ---- */
  "Engine Management 引擎管理": "Engine Management",
  "集群服务编排 · Freqtrade 执行引擎 & TradingAgents 投研引擎":
    "Cluster service orchestration · Freqtrade execution engine & TradingAgents research engine",
  "Freqtrade 执行引擎": "Freqtrade Execution Engine",
  "TradingAgents 投研引擎": "TradingAgents Research Engine",
  "Region ap-southeast-1 · 4 节点 · 5 服务": "Region ap-southeast-1 · 4 nodes · 5 services",
  "最近同步 10:41:08": "Last sync 10:41:08",

  /* ---- 引擎头：副标题 / 关键指标 ---- */
  "交易执行 · 回测 · 容器编排": "Trade execution · backtesting · container orchestration",
  "多智能体投研 · 信号解释 · 风险摘要": "Multi-agent research · signal explanation · risk summary",
  "配置 · Configuration": "Configuration",

  /* ---- 引擎头：紧急停机弹窗 ---- */
  "紧急停机 Freqtrade 引擎？": "Emergency stop the Freqtrade engine?",
  "将立即停止该引擎及其托管的全部 Bot，挂起运行任务。此操作影响实盘交易，请谨慎。":
    "Immediately stops this engine and all bots it hosts, suspending running tasks. This affects live trading — proceed with caution.",
  "Freqtrade 引擎已紧急停机": "Freqtrade engine emergency-stopped",
  "紧急停机 TradingAgents 引擎？": "Emergency stop the TradingAgents engine?",
  "将立即停止该引擎，丢弃队列中未完成的分析任务。":
    "Immediately stops this engine and discards unfinished analysis tasks in the queue.",
  "TradingAgents 引擎已紧急停机": "TradingAgents engine emergency-stopped",

  /* ---- Monitor：指标卡 ---- */
  "托管 Bots · Containers": "Managed Bots · Containers",
  "REST 请求 / 分": "REST requests / min",
  "P95 延迟 84ms": "P95 latency 84ms",
  "调度队列 · Queue": "Scheduler Queue",
  "回测 / 同步任务": "Backtest / sync tasks",
  "错误率 · Error Rate": "Error Rate",
  "近 1h · 健康": "Last 1h · healthy",
  "活跃 Agents": "Active Agents",
  "全部在线": "All online",
  "分析队列 · Queue": "Analysis Queue",
  "触发 HPA 扩容": "HPA scale-up triggered",
  "本月 4.8M / 10M": "This month 4.8M / 10M",
  "平均分析耗时": "Avg analysis time",

  /* ---- Monitor：Pods 表 ---- */
  "实例 · Pods (3)": "Instances · Pods (3)",
  "实例 · Pods (4)": "Instances · Pods (4)",
  "全部就绪": "All ready",
  "运行时长": "Uptime",
  /* 表头「内存」单列：BASE「内存 Memory」是另一个 key，这里单独的「内存」也需登记 */
  "内存": "Memory",

  /* ---- Monitor：资源利用 / 依赖 ---- */
  "资源利用 · Resources": "Resources",
  "内存 Memory": "Memory",
  "网络 I/O": "Network I/O",
  "依赖 · Dependencies": "Dependencies",
  "2s 延迟": "2s delay",

  /* ---- Monitor：Roster（机器人 / Agents）---- */
  "托管机器人 · Bot Containers": "Managed Bots · Bot Containers",
  "Agent 编排 · Roster (8)": "Agent Roster (8)",
  "8 在线": "8 online",
  "市场结构分析": "Market structure analysis",
  "新闻 / 情绪": "News / sentiment",
  "多头观点": "Bull view",
  "空头观点": "Bear view",
  "综合交易建议": "Trade recommendation",

  /* ---- Monitor：服务日志 ---- */
  "服务日志 · Service Logs": "Service Logs",

  /* ---- Operations：运维 / 危险操作 ---- */
  "实例与运维 · Operations": "Instances & Operations",
  "危险操作 · Danger Zone": "Danger Zone",
  /* 扩缩容 toast 组合：「{opMsg} · 目标 {n} 副本」 */
  "目标": "Target",
  "副本": "replicas",
  "扩缩容 Scale": "Scale",
  "应用": "Apply",
  "已提交扩缩容": "Scaling submitted",
  "滚动重启 Rolling Restart": "Rolling Restart",
  "已触发滚动重启": "Rolling restart triggered",
  "热重载配置 Reload": "Hot Reload Config",
  "重载": "Reload",
  "配置已热重载": "Config hot-reloaded",
  "排空并重新调度 Drain": "Drain & Reschedule",
  "排空": "Drain",
  "已开始排空": "Draining started",
  "拉取镜像并重建 Redeploy": "Pull Image & Redeploy",
  "重建": "Rebuild",
  "已开始重建": "Rebuild started",
  "紧急停机 Emergency Stop": "Emergency Stop",
  "立即停止该引擎及其托管的全部 Bot，挂起运行任务。":
    "Immediately stops this engine and all bots it hosts, suspending running tasks.",
  "已紧急停机": "Emergency-stopped",
  "销毁并重建服务 Tear Down": "Tear Down & Rebuild",
  "销毁重建": "Tear down",
  "已开始重建服务": "Service rebuild started",
  "重连模型网关 Reconnect Gateway": "Reconnect Model Gateway",
  "重连": "Reconnect",
  "网关已重连": "Gateway reconnected",
  "重载 Prompt 模板 Reload Prompts": "Reload Prompt Templates",
  "模板已重载": "Templates reloaded",

  /* Freqtrade operations 描述 */
  "调整运行副本数（运行中 3 / 期望 3）。": "Adjust running replicas (running 3 / desired 3).",
  "逐个重建 Pod，不中断托管 Bot 运行。": "Rebuild pods one by one without interrupting hosted bots.",
  "重新加载编排配置，无需重启进程。": "Reload orchestration config without restarting the process.",
  "将实例从当前节点迁移并重新调度。": "Migrate instances off the current node and reschedule.",
  "清空任务队列 Clear Queue": "Clear Task Queue",
  "清空": "Clear",
  "队列已清空": "Queue cleared",
  "清除待处理的回测与同步任务（当前 3）。": "Clear pending backtest and sync tasks (currently 3).",
  "拉取最新镜像标签并重新部署。": "Pull the latest image tag and redeploy.",
  "删除 Deployment 并按当前配置重建，期间服务不可用。":
    "Delete the Deployment and rebuild from the current config; service is unavailable during this time.",

  /* TradingAgents operations 描述 */
  "调整 Worker 副本数（运行中 4 / 期望 4）。": "Adjust worker replicas (running 4 / desired 4).",
  "逐个重建 Worker Pod，进行中的分析会重新入队。":
    "Rebuild worker pods one by one; in-progress analyses are re-queued.",
  "清空分析队列 Clear Queue": "Clear Analysis Queue",
  "清除待处理的分析任务（当前 6）。": "Clear pending analysis tasks (currently 6).",
  "重新建立与 LLM 网关的连接并刷新凭证。": "Re-establish the connection to the LLM gateway and refresh credentials.",
  "从配置中心重新加载 Agent Prompt 模板。": "Reload agent prompt templates from the config center.",
  "删除 Deployment 并按当前配置重建，期间分析不可用。":
    "Delete the Deployment and rebuild from the current config; analysis is unavailable during this time.",

  /* ---- Freqtrade 连接设置 ---- */
  "服务连接 · Service Endpoint": "Service Endpoint",
  "Backend 通过内网 REST API 编排该引擎。凭证加密存储且不明文回显，修改后请先测试再保存。":
    "The backend orchestrates this engine over an internal REST API. Credentials are stored encrypted and never echoed in plain text — test before saving after any change.",
  "内网服务地址 Service URL": "Service URL",
  "健康检查路径 Health Path": "Health Path",
  "请求超时 Timeout (s)": "Timeout (s)",
  "重试次数 Retries": "Retries",
  "mTLS 双向认证": "mTLS mutual authentication",
  "使用集群内 mTLS 证书加密 Backend ↔ 引擎通信。":
    "Use in-cluster mTLS certificates to encrypt backend ↔ engine traffic.",
  "保存连接": "Save connection",
  "交易所连接 · Exchange Endpoints": "Exchange Endpoints",
  "账户管理 →": "Manage accounts →",
  "延迟": "Latency",
  "Binance Futures 连接正常 · 12ms": "Binance Futures connection OK · 12ms",
  "Bybit 延迟偏高 · 220ms": "Bybit latency high · 220ms",

  /* ---- Freqtrade 编辑配置 ---- */
  "部署配置 · Deployment": "Deployment",
  "修改后需滚动重启生效": "A rolling restart is required to apply changes",
  "镜像 Image": "Image",
  "期望副本 Replicas": "Replicas",
  "调度并发 Scheduler": "Scheduler concurrency",
  "CPU 限额 (vCPU / pod)": "CPU limit (vCPU / pod)",
  "内存限额 (per pod)": "Memory limit (per pod)",
  "数据卷 Data Volume": "Data Volume",
  "回测最大并发": "Max backtest concurrency",
  "日志级别 Log Level": "Log Level",
  "重启策略 Restart Policy": "Restart Policy",
  "运行模式与守卫 · Run Mode": "Run Mode & Guards",
  "默认运行模式": "Default run mode",
  "新建 Bot 与该引擎默认进入的模式。": "The default mode for new bots and this engine.",
  "Dry-run 模拟": "Dry-run",
  "Live 实盘": "Live",
  "Dry-run 强制守卫": "Dry-run enforced guard",
  "未通过风控与人工确认时，禁止任何 Bot 切换实盘。":
    "Block any bot from switching to live until risk checks and manual confirmation pass.",
  "实盘切换要求 2FA + 风控": "Live switch requires 2FA + risk",
  "切换实盘需二次验证并通过风控服务评估。":
    "Switching to live requires two-factor verification and a risk-service evaluation.",
  "自动伸缩 · Autoscaling (HPA)": "Autoscaling (HPA)",
  "最小副本 Min": "Min replicas",
  "最大副本 Max": "Max replicas",
  "目标 CPU %": "Target CPU %",

  /* ---- TradingAgents 连接设置 ---- */
  "Redis 队列 Redis URL": "Redis URL",
  "向量库 Vector Store": "Vector Store",
  "行情数据源 Market Feed": "Market Feed",
  "测试依赖": "Test dependencies",
  "依赖全部正常": "All dependencies OK",
  "模型网关 · Model Gateway": "Model Gateway",
  "TradingAgents 多智能体分析所使用的 LLM 网关。API Key 加密存储且不明文回显。":
    "The LLM gateway used by TradingAgents multi-agent analysis. The API key is stored encrypted and never echoed in plain text.",
  "本地 / 自托管": "Local / self-hosted",
  "分析模型 Model": "Analysis model",
  "claude-sonnet (推荐)": "claude-sonnet (recommended)",
  "测试网关": "Test gateway",
  "保存网关": "Save gateway",

  /* ---- TradingAgents 编辑配置 ---- */
  "并发 Concurrency / worker": "Concurrency / worker",
  "模型参数 · Inference": "Inference",
  "每月 Token 配额": "Monthly token quota",
  "单次分析超时 (s)": "Per-analysis timeout (s)",
  "Prompt 模板": "Prompt template",
  "综合市场分析": "Full market analysis",
  "技术面分析": "Technical analysis",
  "回测复盘": "Backtest review",
  "启用的 Agents · Roster": "Enabled Agents · Roster",
  "点击切换启用状态": "Click to toggle enabled state",
  "目标队列深度": "Target queue depth",

  /* ---- ExchangeRow 连接编辑弹窗 ---- */
  "测试": "Test",
  "连接编辑": "Connection editor",
  "凭证加密存储，保存后即时生效": "Credentials are stored encrypted and applied immediately on save",
  "权限 Permission": "Permission",
  "请求超时 (s)": "Timeout (s)",
  "读 / 交易": "Read / Trade",
  "连接正常 · 已校验权限": "Connection OK · permissions verified",
  "连接已保存": "Connection saved",

  /* ---- ActionButtons flash 文案 ---- */
  "检查中…": "Checking…",
  "测试中…": "Testing…",
  "✓ 健康": "✓ Healthy",
  "✓ 连接正常": "✓ Connection OK",
  "✓ 已保存 · 配置已下发": "✓ Saved · config pushed",
};
