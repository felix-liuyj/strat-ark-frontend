import type { ReactNode } from "react";
import { Badge } from "@/components/Badge";
import { useFlash } from "@/components/Flash";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import type { Tone } from "@/ui/icons";
import { HealthCheckButton } from "@/pages/engine-management/parts/ActionButtons";

export interface EngineFact {
  k: string;
  v: ReactNode;
  pos?: boolean;
}

export interface EngineHeaderProps {
  logo: { background: string; color: string; icon: ReactNode };
  name: string;
  sub: string;
  statusText: string;
  statusTiny: string;
  facts: EngineFact[];
  testLabel: string;
  engineLabel: string;
  connectView: ReactNode;
  configView: ReactNode;
  advancedView: ReactNode;
  estop: { title: string; body: string; okText: string; toast: string };
}

/** 引擎服务头：logo / 名称 / 状态 / 关键指标 + 操作区（健康检查、连接/配置/高级模态、紧急停机）。 */
export function EngineHeader(props: EngineHeaderProps) {
  const ui = useUI();
  const t = useT();
  const { flash, node } = useFlash();

  const openModal = (view: ReactNode, title: string, tone: Tone) =>
    ui.modal({
      title: t(title),
      subtitle: t(props.engineLabel),
      tone,
      size: "lg",
      content: <div className="eng-modal">{view}</div>,
      buttons: [{ label: t("common.close"), primary: true }],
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
            <Badge variant="run" height={24}>
              {t(props.statusText)}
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
        <HealthCheckButton testLabel={props.testLabel} flash={flash} />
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
        <button
          className="btn btn-danger btn-sm"
          onClick={() =>
            ui.confirm({
              title: t(props.estop.title),
              body: t(props.estop.body),
              okText: t(props.estop.okText),
              danger: true,
              toast: t(props.estop.toast),
            })
          }
        >
          {t("engine.estopBtn")}
        </button>
      </div>
    </div>
  );
}
