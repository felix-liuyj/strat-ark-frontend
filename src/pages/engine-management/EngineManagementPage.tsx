import { useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { ClusterBar } from "@/pages/engine-management/ClusterBar";
import { FreqtradeEngine, TradingAgentsEngine } from "@/pages/engine-management/engines";
import type { EngineKey } from "@/pages/engine-management/data";
import "@/pages/engine-management/engine.css";

function TopbarActions() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-ok">
        <span className="dot" style={{ width: 7, height: 7, borderRadius: "50%" }} />
        {t("engine.clusterName")}
      </span>
      <button className="icon-btn" aria-label={t("a11y.refresh")} onClick={() => ui.toast(t("engine.refreshedToast"), "ok")}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5" />
        </svg>
      </button>
    </>
  );
}

export function EngineManagementPage() {
  const [tab, setTab] = useState<EngineKey>("freqtrade");
  const contentRef = useRef<HTMLDivElement>(null);
  const t = useT();
  useReveal(contentRef);

  return (
    <>
      <Topbar
        title={t("engine.title")}
        subtitle={t("engine.subtitle")}
        right={<TopbarActions />}
      />
      <div className="content" ref={contentRef}>
        <ClusterBar />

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
          <div className={`ptab-panel ${tab === "freqtrade" ? "on" : ""}`}>
            <FreqtradeEngine />
          </div>
          <div className={`ptab-panel ${tab === "tradingagents" ? "on" : ""}`}>
            <TradingAgentsEngine />
          </div>
        </div>
      </div>
    </>
  );
}
