import { useState } from "react";
import { Stepper } from "@/components/Stepper";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import type { OperationRow } from "@/pages/engine-management/data";

function OperationRowView({ row, engineLabel }: { row: OperationRow; engineLabel: string }) {
  const ui = useUI();
  const t = useT();
  const [replicas, setReplicas] = useState(row.stepper ?? 0);

  const onClick = () => {
    const toastMsg =
      row.stepper !== undefined ? `${t(row.opMsg)} · ${t("engine.opTarget")} ${replicas} ${t("engine.opReplicas")}` : t(row.opMsg);
    ui.confirm({
      title: `${t(row.title)}？`,
      subtitle: t(engineLabel),
      body: t(row.desc),
      okText: t(row.buttonLabel),
      danger: row.danger,
      toast: toastMsg,
    });
  };

  return (
    <div className="set-row">
      <div className="sr-main">
        <div className="sr-t">{t(row.title)}</div>
        <div className="sr-d">{t(row.desc)}</div>
      </div>
      <div className="op-actions">
        {row.stepper !== undefined && <Stepper defaultValue={row.stepper} onChange={setReplicas} />}
        <button className={`btn btn-sm ${row.danger ? "btn-danger" : "btn-ghost"}`} onClick={onClick}>
          {t(row.buttonLabel)}
        </button>
      </div>
    </div>
  );
}

/** 高级操作视图（设计稿 eng-view[data-view=advanced]）：运维操作 + 危险操作区，模态内展示。 */
export function OperationsView({
  engineLabel,
  operations,
  danger,
}: {
  engineLabel: string;
  operations: OperationRow[];
  danger: OperationRow[];
}) {
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("engine.opsTitle")}</h3>
        </div>
        {operations.map((r, i) => (
          <OperationRowView key={i} row={r} engineLabel={engineLabel} />
        ))}
      </div>
      <div className="panel card" style={{ borderColor: "rgba(239,68,68,.25)" }}>
        <div className="card-head">
          <h3 style={{ color: "#FCA5A5" }}>{t("engine.dangerZone")}</h3>
        </div>
        {danger.map((r, i) => (
          <OperationRowView key={i} row={r} engineLabel={engineLabel} />
        ))}
      </div>
    </>
  );
}
