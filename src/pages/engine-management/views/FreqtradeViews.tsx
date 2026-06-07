import { Link } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { FG, SelectField, TextField } from "@/components/Field";
import { Seg } from "@/components/Seg";
import { Stepper } from "@/components/Stepper";
import { Switch } from "@/components/Switch";
import { useFlash } from "@/components/Flash";
import { useT } from "@/i18n/i18n";
import { SaveButton, TestButton } from "@/pages/engine-management/parts/ActionButtons";
import { ExchangeRow } from "@/pages/engine-management/parts/ExchangeRow";

function ArrowRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M9 18l6-6-6-6M3 12h12" />
    </svg>
  );
}

/** Freqtrade · 连接设置（设计稿 eng-view[data-view=connect]）。 */
export function FreqtradeConnect() {
  const { flash, node } = useFlash();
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
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t("engine.ftConnDesc")}
        </p>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("engine.serviceUrl")} value="http://freqtrade-orchestrator.stratark-prod.svc.cluster.local:8080" />
          <TextField label={t("engine.healthPath")} value="/api/v1/ping" />
          <TextField password label={t("engine.restApiToken")} value="ft_tok_••••••••3f9a" />
          <TextField label={t("engine.timeout")} value="30" />
          <TextField label={t("engine.retries")} value="3" />
        </div>
        <div className="set-row" style={{ borderTop: "1px solid var(--line-soft)", marginTop: 8 }}>
          <div className="sr-main">
            <div className="sr-t">{t("engine.mtls")}</div>
            <div className="sr-d">{t("engine.mtlsDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="op-actions" style={{ marginTop: 16 }}>
          <TestButton label="engine.testConnLabel" testLabel="84ms" flash={flash} />
          <SaveButton label="engine.saveConnection" flash={flash} />
          {node}
        </div>
      </div>

      <div className="panel card">
        <div className="card-head">
          <h3>{t("engine.exchangeEndpoints")}</h3>
          <Link className="ch-act" style={{ color: "var(--brand)" }} to="/exchanges">
            {t("engine.manageAccounts")}
            <ArrowRightIcon />
          </Link>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("engine.exTheExchange")}</th>
              <th>{t("engine.thEndpoint")}</th>
              <th>{t("engine.exPermissionTh")}</th>
              <th className="mono">{t("engine.thLatency")}</th>
              <th>{t("engine.exStatusTh")}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <ExchangeRow
              name="Binance Futures"
              endpoint="fapi.binance.com"
              latency="12ms"
              status={{ variant: "run", label: "engine.status.healthy" }}
              testToast={{ msg: "engine.binanceTestOk" }}
            />
            <ExchangeRow
              name="Bybit"
              endpoint="api.bybit.com"
              latency="220ms"
              latencyWarn
              status={{ variant: "warn", label: "engine.status.degraded" }}
              testToast={{ msg: "engine.bybitTestHigh", type: "warn" }}
            />
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Freqtrade · 编辑配置（设计稿 eng-view[data-view=config]）。 */
export function FreqtradeConfig() {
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
          <TextField full label={t("engine.image")} value="stratark/freqtrade-orchestrator:2026.4.2" />
          <FG label={t("engine.replicasDesired")}>
            <Stepper defaultValue={3} />
          </FG>
          <TextField label={t("engine.schedulerConc")} value="8" />
          <TextField label={t("engine.cpuLimit")} value="1" />
          <TextField label={t("engine.memLimit")} value="1.5Gi" />
          <TextField label={t("engine.dataVolume")} value="50Gi" />
          <TextField label={t("engine.maxBacktestConc")} value="4" />
          <SelectField label={t("engine.logLevel")} options={["DEBUG", "INFO", "WARNING", "ERROR"]} selected={1} />
          <SelectField label={t("engine.restartPolicy")} options={["Always", "OnFailure"]} selected={0} />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.runMode")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("engine.defaultRunMode")}</div>
            <div className="sr-d">{t("engine.defaultRunModeDesc")}</div>
          </div>
          <Seg large options={[t("engine.dryRun"), t("engine.live")]} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("engine.dryRunGuard")}</div>
            <div className="sr-d">{t("engine.dryRunGuardDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("engine.liveRequires2fa")}</div>
            <div className="sr-d">{t("engine.liveRequires2faDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.autoscaling")}</h3>
          <Switch defaultOn />
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <TextField label={t("engine.minReplicas")} value="3" />
          <TextField label={t("engine.maxReplicas")} value="6" />
          <TextField label={t("engine.targetCpu")} value="70" />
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
