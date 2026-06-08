import { useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { listEngines } from "@/api/engine";
import { ServiceBar } from "@/pages/engine-management/ServiceBar";
import { EnginePanel } from "@/pages/engine-management/engines";
import type { EngineKey } from "@/pages/engine-management/data";
import type { Engine } from "@/types/engine";
import "@/pages/engine-management/engine.css";

function TopbarActions({ onRefresh }: { onRefresh: () => void }) {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-ok">
        <span className="dot" style={{ width: 7, height: 7, borderRadius: "50%" }} />
        {t("engine.serviceName")}
      </span>
      <button
        className="icon-btn"
        aria-label={t("a11y.refresh")}
        onClick={() => {
          onRefresh();
          ui.toast(t("engine.refreshedToast"), "ok");
        }}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5" />
        </svg>
      </button>
    </>
  );
}

/** 引擎管理页（管理员）：顶部服务条 + 两套引擎切换，数据取自 /engines 与 /engines/{kind}/monitor。 */
export function EngineManagementPage() {
  const [tab, setTab] = useState<EngineKey>("freqtrade");
  const contentRef = useRef<HTMLDivElement>(null);
  const t = useT();
  useReveal(contentRef);
  const { data, loading, error, refetch } = useApi<Engine[]>(() => listEngines(), []);
  const engines = data ?? [];

  const findEngine = (kind: EngineKey): Engine | undefined => engines.find((e) => e.engineKind === kind);

  return (
    <>
      <Topbar title={t("engine.title")} subtitle={t("engine.subtitle")} right={<TopbarActions onRefresh={refetch} />} />
      <div className="content" ref={contentRef}>
        {loading && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}</div>}
        {!loading && !error && (
          <>
            <ServiceBar engines={engines} />

            <div className="ptabs" data-rise data-order={1} style={{ marginTop: 18 }}>
              <button className={`ptab ${tab === "freqtrade" ? "on" : ""}`} onClick={() => setTab("freqtrade")}>
                <span className="pt-dot" style={{ background: "var(--success)" }} />
                {t("engine.tabFreqtrade")}
              </button>
              <button className={`ptab ${tab === "tradingagents" ? "on" : ""}`} onClick={() => setTab("tradingagents")}>
                <span className="pt-dot" style={{ background: "var(--success)" }} />
                {t("engine.tabTradingAgents")}
              </button>
            </div>

            <div data-rise data-order={2}>
              {(["freqtrade", "tradingagents"] as EngineKey[]).map((kind) => {
                const engine = findEngine(kind);
                return (
                  <div className={`ptab-panel ${tab === kind ? "on" : ""}`} key={kind}>
                    {engine ? <EnginePanel engine={engine} /> : <div className="panel panel-pad muted">{t("common.empty")}</div>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
