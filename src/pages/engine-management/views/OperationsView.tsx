import { Badge, type BadgeVariant } from "@/components/Badge";
import { useUI } from "@/ui/UIProvider";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import { executeEngineOp, listEngineOps } from "@/api/engine";
import { OP_TOAST_KEY, type OperationRow } from "@/pages/engine-management/data";
import type { EngineKind, EngineOp, EngineOpExecutePayload, EngineOpType } from "@/types/engine";

/* 运维操作结果状态 → Badge 变体。 */
const OP_STATUS_VARIANT: Record<string, BadgeVariant> = { success: "run", failed: "live" };

/** scale 的副本数输入（绑定外部 ref）。 */
function ReplicasInput({ valueRef }: { valueRef: { current: string } }) {
  const t = useT();
  return (
    <div className="fg" style={{ marginTop: 6 }}>
      <label>{t("engine.targetReplicas")}</label>
      <input
        type="number"
        min={0}
        defaultValue={valueRef.current}
        onChange={(e) => {
          valueRef.current = e.target.value;
        }}
      />
    </div>
  );
}

/** redeploy 的镜像标签输入（可选，绑定外部 ref）。 */
function ImageInput({ valueRef }: { valueRef: { current: string } }) {
  const t = useT();
  return (
    <div className="fg" style={{ marginTop: 6 }}>
      <label>{t("engine.redeployImage")}</label>
      <input
        defaultValue={valueRef.current}
        placeholder={t("engine.redeployImagePh")}
        onChange={(e) => {
          valueRef.current = e.target.value;
        }}
      />
    </div>
  );
}

function OperationRowView({ row, onRun }: { row: OperationRow; onRun: (row: OperationRow) => void }) {
  const t = useT();
  return (
    <div className="set-row">
      <div className="sr-main">
        <div className="sr-t">{t(row.titleKey)}</div>
        <div className="sr-d">{t(row.descKey)}</div>
      </div>
      <div className="op-actions">
        <button className={`btn btn-sm ${row.danger ? "btn-danger" : "btn-ghost"}`} onClick={() => onRun(row)}>
          {t(row.buttonKey)}
        </button>
      </div>
    </div>
  );
}

function OpsHistory({ ops }: { ops: EngineOp[] }) {
  const t = useT();
  return (
    <div className="panel card" style={{ marginTop: 16 }}>
      <div className="card-head">
        <h3>{t("engine.opsHistoryTitle")}</h3>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("th.time")}</th>
            <th>{t("engine.thOpType")}</th>
            <th>{t("th.status")}</th>
            <th>{t("engine.thResult")}</th>
          </tr>
        </thead>
        <tbody>
          {ops.length === 0 && (
            <tr>
              <td colSpan={4} className="muted" style={{ textAlign: "center", padding: "20px 0" }}>
                {t("common.empty")}
              </td>
            </tr>
          )}
          {ops.map((op) => (
            <tr className="row-hover" key={op.id}>
              <td className="mono tiny">{op.createdAt.slice(0, 19).replace("T", " ")}</td>
              <td className="mono tiny">{op.opType}</td>
              <td>
                <Badge variant={OP_STATUS_VARIANT[op.status] ?? "neutral"} height={20}>
                  {t(op.status === "success" ? "engine.opSuccess" : "engine.opFailed")}
                </Badge>
              </td>
              <td className="tiny muted">{op.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 高级运维视图：运维操作 + 危险操作 + 运维流水，所有操作调真实 executeEngineOp。 */
export function OperationsView({
  kind,
  operations,
  danger,
  onChanged,
}: {
  kind: EngineKind;
  operations: OperationRow[];
  danger: OperationRow[];
  onChanged?: () => void;
}) {
  const ui = useUI();
  const t = useT();
  const { data, refetch } = useApi<EngineOp[]>(() => listEngineOps(kind), [kind]);
  const ops = data ?? [];

  /** 实际下发：成功 toast + 刷新监控与流水；失败 toast danger。 */
  const dispatch = (opType: EngineOpType, payload: Partial<EngineOpExecutePayload> = {}) => {
    executeEngineOp(kind, { opType, ...payload })
      .then((op) => {
        ui.toast(op.status === "success" ? t(OP_TOAST_KEY[opType]) : op.message, op.status === "success" ? "ok" : "danger");
        refetch();
        onChanged?.();
      })
      .catch((err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger"));
  };

  /** scale：弹出副本数输入后下发。 */
  const runScale = (row: OperationRow) => {
    const valueRef = { current: "1" };
    ui.modal({
      title: `${t(row.titleKey)}`,
      subtitle: t(`engine.tab${kind === "freqtrade" ? "Freqtrade" : "TradingAgents"}`),
      tone: "brand",
      content: <ReplicasInput valueRef={valueRef} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t(row.buttonKey),
          primary: true,
          onClick: () => {
            const replicas = Number(valueRef.current);
            if (!Number.isFinite(replicas) || replicas < 0) {
              ui.toast(t("engine.replicasRequired"), "warn");
              return false;
            }
            dispatch("scale", { replicas });
          },
        },
      ],
    });
  };

  /** redeploy：弹出可选镜像标签后下发。 */
  const runRedeploy = (row: OperationRow) => {
    const valueRef = { current: "" };
    ui.modal({
      title: `${t(row.titleKey)}`,
      subtitle: t(`engine.tab${kind === "freqtrade" ? "Freqtrade" : "TradingAgents"}`),
      tone: "warn",
      content: <ImageInput valueRef={valueRef} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t(row.buttonKey),
          primary: true,
          onClick: () => dispatch("redeploy", valueRef.current ? { image: valueRef.current } : {}),
        },
      ],
    });
  };

  /** 危险操作：二次强确认（danger 样式 + 醒目文案）后下发。 */
  const runDanger = (row: OperationRow) => {
    ui.confirm({
      title: `${t(row.titleKey)}`,
      subtitle: t(`engine.tab${kind === "freqtrade" ? "Freqtrade" : "TradingAgents"}`),
      body: t(row.descKey),
      okText: t(row.buttonKey),
      danger: true,
      onConfirm: () => dispatch(row.opType),
    });
  };

  /** 普通运维操作：二次确认后下发。 */
  const runStandard = (row: OperationRow) => {
    ui.confirm({
      title: `${t(row.titleKey)}`,
      subtitle: t(`engine.tab${kind === "freqtrade" ? "Freqtrade" : "TradingAgents"}`),
      body: t(row.descKey),
      okText: t(row.buttonKey),
      onConfirm: () => dispatch(row.opType),
    });
  };

  const onRun = (row: OperationRow) => {
    if (row.danger) return runDanger(row);
    if (row.opType === "scale") return runScale(row);
    if (row.opType === "redeploy") return runRedeploy(row);
    return runStandard(row);
  };

  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.opsTitle")}</h3>
        </div>
        {operations.map((row) => (
          <OperationRowView key={row.opType} row={row} onRun={onRun} />
        ))}
      </div>
      <div className="panel card" style={{ borderColor: "rgba(239,68,68,.25)" }}>
        <div className="card-head">
          <h3 style={{ color: "#FCA5A5" }}>{t("engine.dangerZone")}</h3>
        </div>
        {danger.map((row) => (
          <OperationRowView key={row.opType} row={row} onRun={onRun} />
        ))}
      </div>
      <OpsHistory ops={ops} />
    </>
  );
}
