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

/** Freqtrade · 连接设置（设计稿 eng-view[data-view=connect]）。 */
export function FreqtradeConnect() {
  const { flash, node } = useFlash();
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
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t("Backend 通过内网 REST API 编排该引擎。凭证加密存储且不明文回显，修改后请先测试再保存。")}
        </p>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("内网服务地址 Service URL")} value="http://freqtrade-orchestrator.stratark-prod.svc.cluster.local:8080" />
          <TextField label={t("健康检查路径 Health Path")} value="/api/v1/ping" />
          <TextField password label="REST API Token" value="ft_tok_••••••••3f9a" />
          <TextField label={t("请求超时 Timeout (s)")} value="30" />
          <TextField label={t("重试次数 Retries")} value="3" />
        </div>
        <div className="set-row" style={{ borderTop: "1px solid var(--line-soft)", marginTop: 8 }}>
          <div className="sr-main">
            <div className="sr-t">{t("mTLS 双向认证")}</div>
            <div className="sr-d">{t("使用集群内 mTLS 证书加密 Backend ↔ 引擎通信。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="op-actions" style={{ marginTop: 16 }}>
          <TestButton label="测试连接" testLabel="84ms" flash={flash} />
          <SaveButton label="保存连接" flash={flash} />
          {node}
        </div>
      </div>

      <div className="panel card">
        <div className="card-head">
          <h3>{t("交易所连接 · Exchange Endpoints")}</h3>
          <Link className="ch-act" style={{ color: "var(--brand)" }} to="/exchanges">
            {t("账户管理 →")}
          </Link>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("交易所")}</th>
              <th>Endpoint</th>
              <th>{t("权限")}</th>
              <th className="mono">{t("延迟")}</th>
              <th>{t("状态")}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <ExchangeRow
              name="Binance Futures"
              endpoint="fapi.binance.com"
              latency="12ms"
              status={{ variant: "run", label: "Healthy" }}
              testToast={{ msg: "Binance Futures 连接正常 · 12ms" }}
            />
            <ExchangeRow
              name="Bybit"
              endpoint="api.bybit.com"
              latency="220ms"
              latencyWarn
              status={{ variant: "warn", label: "Degraded" }}
              testToast={{ msg: "Bybit 延迟偏高 · 220ms", type: "warn" }}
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
          <h3>{t("部署配置 · Deployment")}</h3>
          <span className="tiny muted">{t("修改后需滚动重启生效")}</span>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("镜像 Image")} value="stratark/freqtrade-orchestrator:2026.4.2" />
          <FG label={t("期望副本 Replicas")}>
            <Stepper defaultValue={3} />
          </FG>
          <TextField label={t("调度并发 Scheduler")} value="8" />
          <TextField label={t("CPU 限额 (vCPU / pod)")} value="1" />
          <TextField label={t("内存限额 (per pod)")} value="1.5Gi" />
          <TextField label={t("数据卷 Data Volume")} value="50Gi" />
          <TextField label={t("回测最大并发")} value="4" />
          <SelectField label={t("日志级别 Log Level")} options={["DEBUG", "INFO", "WARNING", "ERROR"]} selected={1} />
          <SelectField label={t("重启策略 Restart Policy")} options={["Always", "OnFailure"]} selected={0} />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("运行模式与守卫 · Run Mode")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("默认运行模式")}</div>
            <div className="sr-d">{t("新建 Bot 与该引擎默认进入的模式。")}</div>
          </div>
          <Seg large options={[t("Dry-run 模拟"), t("Live 实盘")]} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("Dry-run 强制守卫")}</div>
            <div className="sr-d">{t("未通过风控与人工确认时，禁止任何 Bot 切换实盘。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("实盘切换要求 2FA + 风控")}</div>
            <div className="sr-d">{t("切换实盘需二次验证并通过风控服务评估。")}</div>
          </div>
          <Switch defaultOn />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("自动伸缩 · Autoscaling (HPA)")}</h3>
          <Switch defaultOn />
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <TextField label={t("最小副本 Min")} value="3" />
          <TextField label={t("最大副本 Max")} value="6" />
          <TextField label={t("目标 CPU %")} value="70" />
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
