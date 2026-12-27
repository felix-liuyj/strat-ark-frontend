import type { ReactNode } from "react";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { useFlash } from "@/components/Flash";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import type { Tone } from "@/ui/icons";
import { executeEngineOp } from "@/api/engine";
import { HealthCheckButton } from "@/pages/engine-management/parts/ActionButtons";
import type { EngineKind } from "@/types/engine";

export interface EngineFact {
  k: string;
  v: ReactNode;
  pos?: boolean;
}

/* 运行时状态 → Badge 变体 + 状态文案 key。 */
const RUNTIME_BADGE: Record<string, { variant: BadgeVariant; key: string }> = {
  unknown: { variant: "neutral", key: "engine.status.unknown" },
  running: { variant: "run", key: "engine.status.runningHealthy" },
  degraded: { variant: "warn", key: "engine.status.degraded" },
  stopped: { variant: "neutral", key: "engine.status.stopped" },
  deploying: { variant: "dry", key: "engine.status.syncing" },
};

export interface EngineHeaderProps {
  kind: EngineKind;
  logo: { background: string; color: string; icon: ReactNode };
  name: string;
  sub: string;
  /** 运行时状态（来自监控 runtimeStatus）。 */
  runtimeStatus: string;
  statusTiny: string;
  facts: EngineFact[];
  engineLabel: string;
  connectView: ReactNode;
  configView: ReactNode;
  advancedView: ReactNode;
  /** 紧急停机弹窗文案。 */
  estop: { title: string; body: string };
  /** 运维 / 配置变更后刷新监控。 */
  onChanged?: () => void;
}

/** 引擎服务头：logo / 名称 / 状态 / 关键指标 + 操作区（健康检查、连接/配置/高级模态、紧急停机）。 */
export function EngineHeader(props: EngineHeaderProps) {
  const ui = useUI();
  const t = useT();
  const { flash, node } = useFlash();
  const badge = RUNTIME_BADGE[props.runtimeStatus] ?? RUNTIME_BADGE.unknown;

  const openModal = (view: ReactNode, title: string, tone: Tone) =>
    ui.modal({
      title: t(title),
      subtitle: t(props.engineLabel),
      tone,
      size: "lg",
      content: <div className="eng-modal">{view}</div>,
      buttons: [{ label: t("common.close"), primary: true }],
    });

  /** 紧急停机：二次强确认后调真实 emergency_stop 运维操作。 */
  const onEmergencyStop = () =>
    ui.confirm({
      title: t(props.estop.title),
      subtitle: t(props.engineLabel),
      body: t(props.estop.body),
      okText: t("engine.estopBtn"),
      danger: true,
      onConfirm: () => {
        return executeEngineOp(props.kind, { opType: "emergency_stop" })
          .then((op) => {
            ui.toast(op.message, op.status === "success" ? "ok" : "danger");
            props.onChanged?.();
          })
          .catch((err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger"));
      },
    });

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="eng-head">
        <div className="eng-logo" style={{ background: props.logo.background, color: props.logo.color }}>
          {props.logo.icon}
        </div>
        <div>
          <div className="eng-name">{props.name}</div>
          <div className="eng-sub">{props.sub}</div>
          <div style={{ marginTop: 8 }}>
            <Badge variant={badge.variant} height={24}>
              {t(badge.key)}
            </Badge>{" "}
            <span className="tiny muted" style={{ marginLeft: 6 }}>
              {t(props.statusTiny)}
            </span>
          </div>
        </div>
        <div className="eng-facts">
          {props.facts.map((f, i) => (
            <div className="eng-fact" key={i}>
              <div className="fk">{t(f.k)}</div>
              <div className={`fv ${f.pos ? "pos" : ""}`.trim()}>{f.v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="eng-actions">
        <HealthCheckButton kind={props.kind} flash={flash} onChanged={props.onChanged} />
        <button className="btn btn-ghost btn-sm" onClick={() => openModal(props.connectView, "engine.modalConnect", "brand")}>
          {t("engine.connectBtn")}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => openModal(props.configView, "engine.modalConfig", "brand")}>
          {t("engine.editConfigBtn")}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => openModal(props.advancedView, "engine.modalAdvanced", "warn")}>
          {t("engine.advancedBtn")}
        </button>
        {node}
        <div style={{ flex: 1 }} />
        <button className="btn btn-danger btn-sm" onClick={onEmergencyStop}>
          {t("engine.estopBtn")}
        </button>
      </div>
    </div>
  );
}
