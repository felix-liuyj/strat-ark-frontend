import { Badge } from "@/components/Badge";
import { Chips } from "@/components/Chips";
import { FG, SelectField, TextField } from "@/components/Field";
import { Stepper } from "@/components/Stepper";
import { Switch } from "@/components/Switch";
import { useFlash } from "@/components/Flash";
import { useT } from "@/i18n/i18n";
import { SaveButton, TestButton } from "@/pages/engine-management/parts/ActionButtons";

const AGENT_KEYS = [
  "engine.agentNameMarket",
  "engine.agentNameTechnical",
  "engine.agentNameSentiment",
  "engine.agentNameBull",
  "engine.agentNameBear",
  "engine.agentNameTrader",
  "engine.agentNameRisk",
  "engine.agentNamePortfolio",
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
          <h3>{t("engine.serviceEndpoint")}</h3>
          <Badge variant="run" height={22}>
            {t("status.connected")}
          </Badge>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("engine.serviceUrl")} value="http://tradingagents-worker.stratark-prod.svc.cluster.local:9100" />
          <TextField label={t("engine.redisUrl")} value="redis://redis.stratark-prod.svc:6379/2" />
          <TextField label={t("engine.vectorStore")} value="postgres://pgvector.stratark-prod:5432/agents" />
          <TextField label={t("engine.marketFeed")} value="wss://market-feed.stratark-prod.svc:7000" />
          <TextField label={t("engine.timeout")} value="60" />
        </div>
        <div className="op-actions" style={{ marginTop: 16 }}>
          <TestButton label="engine.testDeps" testLabel="engine.depsAllOk" flash={endpoint.flash} />
          <SaveButton label="engine.saveConnection" flash={endpoint.flash} />
          {endpoint.node}
        </div>
      </div>

      <div className="panel card">
        <div className="card-head">
          <h3>{t("engine.modelGateway")}</h3>
          <Badge variant="run" height={22}>
            {t("status.connected")}
          </Badge>
        </div>
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t("engine.taGatewayDesc")}
        </p>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <SelectField label={t("engine.provider")} options={["Anthropic", "OpenAI", t("engine.localSelfHosted")]} selected={0} />
          <SelectField label={t("engine.analysisModel")} options={[t("engine.claudeSonnetRec"), "claude-opus", "gpt-4o"]} selected={0} />
          <TextField full label={t("engine.gatewayEndpoint")} value="https://api.anthropic.com" />
          <TextField full password label={t("engine.apiKey")} value="sk-ant-••••••••••••7f3a" />
        </div>
        <div className="op-actions" style={{ marginTop: 16 }}>
          <TestButton label="engine.testGateway" testLabel="142ms" flash={gateway.flash} />
          <SaveButton label="engine.saveGateway" flash={gateway.flash} />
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
          <h3>{t("engine.deployment")}</h3>
          <span className="tiny muted">{t("engine.rollingRestartHint")}</span>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("engine.image")} value="stratark/tradingagents-worker:2026.4.0" />
          <FG label={t("engine.replicasDesired")}>
            <Stepper defaultValue={4} />
          </FG>
          <TextField label={t("engine.concPerWorker")} value="8" />
          <TextField label={t("engine.cpuLimit")} value="1.5" />
          <TextField label={t("engine.memLimit")} value="3Gi" />
          <SelectField label={t("engine.logLevel")} options={["DEBUG", "INFO", "WARNING", "ERROR"]} selected={1} />
          <TextField label={t("engine.retries")} value="2" />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.inference")}</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <TextField label={t("engine.temperature")} value="0.3" />
          <TextField label={t("engine.maxTokens")} value="4096" />
          <TextField label={t("engine.topP")} value="0.9" />
          <TextField label={t("engine.monthlyTokenQuota")} value="10M" />
          <TextField label={t("engine.perAnalysisTimeout")} value="45" />
          <SelectField label={t("engine.promptTemplate")} options={[t("engine.promptFull"), t("engine.promptTechnical"), t("engine.promptBacktest")]} selected={0} />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.enabledAgents")}</h3>
          <span className="tiny muted">{t("engine.clickToToggle")}</span>
        </div>
        <Chips multi items={AGENT_KEYS.map((key) => t(key))} />
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.autoscaling")}</h3>
          <Switch defaultOn />
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <TextField label={t("engine.minReplicas")} value="2" />
          <TextField label={t("engine.maxReplicas")} value="6" />
          <TextField label={t("engine.targetQueueDepth")} value="20" />
        </div>
      </div>

      <div className="op-actions">
        <SaveButton label="common.saveConfig" flash={flash} />
        <button className="btn btn-ghost btn-sm">{t("common.reset")}</button>
        {node}
      </div>
    </>
  );
}
