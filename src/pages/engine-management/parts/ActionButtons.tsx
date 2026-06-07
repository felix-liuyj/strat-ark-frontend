import { useEffect, useRef } from "react";
import type { FlashApi } from "@/components/Flash";
import { useT } from "@/i18n/i18n";

function useTimer() {
  const ref = useRef<ReturnType<typeof setTimeout>>();
  useEffect(
    () => () => {
      if (ref.current) clearTimeout(ref.current);
    },
    [],
  );
  return ref;
}

/** 引擎头部「健康检查」：检查中…(muted) → 700ms → 健康 · {testLabel}。 */
export function HealthCheckButton({ testLabel, flash }: { testLabel: string; flash: FlashApi["flash"] }) {
  const timer = useTimer();
  const t = useT();
  return (
    <button
      className="btn btn-ghost btn-sm"
      onClick={() => {
        flash(t("engine.checking"), "muted");
        timer.current = setTimeout(() => flash(`${t("engine.flashHealthy")} · ${t(testLabel)}`, ""), 700);
      }}
    >
      {t("engine.healthCheck")}
    </button>
  );
}

/** 连接面板「测试」：测试中…(muted) → 800ms → 连接正常 · {testLabel}。 */
export function TestButton({ label, testLabel, flash }: { label: string; testLabel: string; flash: FlashApi["flash"] }) {
  const timer = useTimer();
  const t = useT();
  return (
    <button
      className="btn btn-ghost btn-sm"
      onClick={() => {
        flash(t("engine.testing"), "muted");
        timer.current = setTimeout(() => flash(`${t("engine.flashConnOk")} · ${t(testLabel)}`, ""), 800);
      }}
    >
      {t(label)}
    </button>
  );
}

/** 保存按钮：立即 flash（默认「已保存 · 配置已下发」）。 */
export function SaveButton({ label, flash, msg = "engine.flashSaved" }: { label: string; flash: FlashApi["flash"]; msg?: string }) {
  const t = useT();
  return (
    <button className="btn btn-primary btn-sm" onClick={() => flash(t(msg), "")}>
      {t(label)}
    </button>
  );
}
