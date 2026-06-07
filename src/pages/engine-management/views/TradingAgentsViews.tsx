import { Badge } from "@/components/Badge";
import { Chips } from "@/components/Chips";
import { FG, SelectField, TextField } from "@/components/Field";
import { Stepper } from "@/components/Stepper";
import { Switch } from "@/components/Switch";
import { useFlash } from "@/components/Flash";
import { useT } from "@/i18n/i18n";
import { SaveButton, TestButton } from "@/pages/engine-management/parts/ActionButtons";

const AGENTS = [
  "Market Analyst",
  "Technical Analyst",
  "Sentiment Analyst",
  "Bull Researcher",
  "Bear Researcher",
  "Trader Agent",
  "Risk Manager",
  "Portfolio Manager",
];

/** TradingAgents · 连接设置（设计稿 eng-view[data-view=connect]）。 */
export function TradingAgentsConnect() {
  const endpoint = useFlash();
  const gateway = useFlash();
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("服务连接 · Service Endpoint")}</h3>
          <Badge variant="run" height={22}>
            {t("已连接")}
          </Badge>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("内网服务地址 Service URL")} value="http://tradingagents-worker.stratark-prod.svc.cluster.local:9100" />
          <TextField label={t("Redis 队列 Redis URL")} value="redis://redis.stratark-prod.svc:6379/2" />
          <TextField label={t("向量库 Vector Store")} value="postgres://pgvector.stratark-prod:5432/agents" />
          <TextField label={t("行情数据源 Market Feed")} value="wss://market-feed.stratark-prod.svc:7000" />
          <TextField label={t("请求超时 Timeout (s)")} value="60" />
        </div>
        <div className="op-actions" style={{ marginTop: 16 }}>
          <TestButton label="测试依赖" testLabel="依赖全部正常" flash={endpoint.flash} />
          <SaveButton label="保存连接" flash={endpoint.flash} />
          {endpoint.node}
        </div>
      </div>

      <div className="panel card">
        <div className="card-head">
          <h3>{t("模型网关 · Model Gateway")}</h3>
          <Badge variant="run" height={22}>
            {t("已连接")}
          </Badge>
        </div>
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t("TradingAgents 多智能体分析所使用的 LLM 网关。API Key 加密存储且不明文回显。")}
        </p>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <SelectField label="Provider" options={["Anthropic", "OpenAI", t("本地 / 自托管")]} selected={0} />
          <SelectField label={t("分析模型 Model")} options={[t("claude-sonnet (推荐)"), "claude-opus", "gpt-4o"]} selected={0} />
          <TextField full label="Gateway Endpoint" value="https://api.anthropic.com" />
          <TextField full password label="API Key" value="sk-ant-••••••••••••7f3a" />
        </div>
        <div className="op-actions" style={{ marginTop: 16 }}>
          <TestButton label="测试网关" testLabel="142ms" flash={gateway.flash} />
          <SaveButton label="保存网关" flash={gateway.flash} />
          {gateway.node}
        </div>
      </div>
    </>
  );
}

/** TradingAgents · 编辑配置（设计稿 eng-view[data-view=config]）。 */
export function TradingAgentsConfig() {
  const { flash, node } = useFlash();
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("部署配置 · Deployment")}</h3>
          <span className="tiny muted">{t("修改后需滚动重启生效")}</span>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("镜像 Image")} value="stratark/tradingagents-worker:2026.4.0" />
          <FG label={t("期望副本 Replicas")}>
            <Stepper defaultValue={4} />
          </FG>
          <TextField label={t("并发 Concurrency / worker")} value="8" />
          <TextField label={t("CPU 限额 (vCPU / pod)")} value="1.5" />
          <TextField label={t("内存限额 (per pod)")} value="3Gi" />
          <SelectField label={t("日志级别 Log Level")} options={["DEBUG", "INFO", "WARNING", "ERROR"]} selected={1} />
          <TextField label={t("重试次数 Retries")} value="2" />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("模型参数 · Inference")}</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <TextField label="Temperature" value="0.3" />
          <TextField label="Max Tokens" value="4096" />
          <TextField label="Top-p" value="0.9" />
          <TextField label={t("每月 Token 配额")} value="10M" />
          <TextField label={t("单次分析超时 (s)")} value="45" />
          <SelectField label={t("Prompt 模板")} options={[t("综合市场分析"), t("技术面分析"), t("回测复盘")]} selected={0} />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("启用的 Agents · Roster")}</h3>
          <span className="tiny muted">{t("点击切换启用状态")}</span>
        </div>
        <Chips multi items={AGENTS} />
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("自动伸缩 · Autoscaling (HPA)")}</h3>
          <Switch defaultOn />
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <TextField label={t("最小副本 Min")} value="2" />
          <TextField label={t("最大副本 Max")} value="6" />
          <TextField label={t("目标队列深度")} value="20" />
        </div>
      </div>

      <div className="op-actions">
        <SaveButton label="保存配置" flash={flash} />
        <button className="btn btn-ghost btn-sm">{t("重置")}</button>
        {node}
      </div>
    </>
  );
}
