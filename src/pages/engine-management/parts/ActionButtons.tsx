import { useState } from "react";
import type { FlashApi } from "@/components/Flash";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { executeEngineOp } from "@/api/engine";
import type { EngineKind } from "@/types/engine";

/** 引擎头部「健康检查」：调真实 test_connection 运维操作，结果落 flash。 */
export function HealthCheckButton({ kind, flash, onChanged }: { kind: EngineKind; flash: FlashApi["flash"]; onChanged?: () => void }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="btn btn-ghost btn-sm"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        flash(t("engine.checking"), "muted");
        executeEngineOp(kind, { opType: "test_connection" })
          .then((op) => {
            flash(op.message, op.status === "success" ? "" : "muted");
            onChanged?.();
          })
          .catch((err: unknown) => flash(err instanceof Error ? err.message : String(err), "muted"))
          .finally(() => setBusy(false));
      }}
    >
      {t("engine.healthCheck")}
    </button>
  );
}

/** 连接面板「测试连接」：调真实 test_connection 运维操作，结果落 toast。 */
export function TestConnectionButton({ kind, labelKey }: { kind: EngineKind; labelKey: string }) {
  const ui = useUI();
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="btn btn-ghost btn-sm"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        executeEngineOp(kind, { opType: "test_connection" })
          .then((op) => ui.toast(op.message, op.status === "success" ? "ok" : "danger"))
          .catch((err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger"))
          .finally(() => setBusy(false));
      }}
    >
      {t(labelKey)}
    </button>
  );
}
