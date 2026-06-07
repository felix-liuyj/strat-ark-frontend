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
        Cluster prod-sg-1
      </span>
      <button className="icon-btn" aria-label="refresh" onClick={() => ui.toast(t("已刷新集群状态"), "ok")}>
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
        title={t("Engine Management 引擎管理")}
        subtitle={t("集群服务编排 · Freqtrade 执行引擎 & TradingAgents 投研引擎")}
        right={<TopbarActions />}
      />
      <div className="content" ref={contentRef}>
        <ClusterBar />

        <div className="ptabs" data-rise data-order={1} style={{ marginTop: 18 }}>
          <button className={`ptab ${tab === "freqtrade" ? "on" : ""}`} onClick={() => setTab("freqtrade")}>
            <span className="pt-dot" style={{ background: "var(--success)" }} />
            {t("Freqtrade 执行引擎")}
          </button>
          <button className={`ptab ${tab === "tradingagents" ? "on" : ""}`} onClick={() => setTab("tradingagents")}>
            <span className="pt-dot" style={{ background: "var(--success)" }} />
            {t("TradingAgents 投研引擎")}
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
