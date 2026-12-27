import { useState, type ReactNode } from "react";
import { useApi } from "@/hooks/useApi";
import { getEngineMonitor } from "@/api/engine";
import { useT } from "@/i18n/i18n";
import { EngineHeader, type EngineFact } from "@/pages/engine-management/EngineHeader";
import { MonitorView } from "@/pages/engine-management/MonitorView";
import { OperationsView } from "@/pages/engine-management/views/OperationsView";
import { FreqtradeConfig, FreqtradeConnect } from "@/pages/engine-management/views/FreqtradeViews";
import { TradingAgentsConfig, TradingAgentsConnect } from "@/pages/engine-management/views/TradingAgentsViews";
import {
  ENGINE_DANGER_OPERATIONS,
  FREQTRADE_OPERATIONS,
  TRADINGAGENTS_OPERATIONS,
} from "@/pages/engine-management/data";
import type { Engine, EngineKind, EngineMonitor } from "@/types/engine";

const FreqtradeLogo = (
  <svg width="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);

const TradingAgentsLogo = (
  <svg width="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
  </svg>
);

/** 监控快照 → 引擎头关键指标（连接 / 队列深度 / 错误率 / 同步时间）。 */
function snapshotFacts(monitor: EngineMonitor, t: (key: string) => string): EngineFact[] {
  const connectionValue = monitor.connected
    ? monitor.latencyMs != null
      ? `${t("engine.connected")} · ${monitor.latencyMs}ms`
      : t("engine.connected")
    : t("engine.disconnected");
  return [
    { k: "engine.fact.connection", v: connectionValue, pos: monitor.connected },
    { k: "engine.fact.queue", v: String(monitor.queueDepth ?? "—") },
    { k: "engine.fact.errorRate", v: monitor.errorRate || "—", pos: monitor.errorRate.startsWith("0") },
    { k: "engine.fact.synced", v: monitor.syncedAt.slice(11, 19) },
  ];
}

interface EngineViewConfig {
  logo: { background: string; color: string; icon: typeof FreqtradeLogo };
  statusTiny: string;
  engineLabel: string;
  estop: { title: string; body: string };
  connectView: (onChanged: () => void) => ReactNode;
  configView: (onChanged: () => void) => ReactNode;
  operations: typeof FREQTRADE_OPERATIONS;
}

const ENGINE_VIEWS: Record<Engine["engineKind"], EngineViewConfig> = {
  freqtrade: {
    logo: { background: "rgba(59,130,246,.12)", color: "var(--blue-soft)", icon: FreqtradeLogo },
    statusTiny: "engine.ftStatusTiny",
    engineLabel: "engine.tabFreqtrade",
    estop: { title: "engine.ftEstopTitle", body: "engine.ftEstopBody" },
    connectView: (onChanged) => <FreqtradeConnect onChanged={onChanged} />,
    configView: (onChanged) => <FreqtradeConfig onChanged={onChanged} />,
    operations: FREQTRADE_OPERATIONS,
  },
  tradingagents: {
    logo: { background: "rgba(94,234,212,.12)", color: "var(--brand)", icon: TradingAgentsLogo },
    statusTiny: "engine.taStatusTiny",
    engineLabel: "engine.tabTradingAgents",
    estop: { title: "engine.taEstopTitle", body: "engine.taEstopBody" },
    connectView: (onChanged) => <TradingAgentsConnect onChanged={onChanged} />,
    configView: (onChanged) => <TradingAgentsConfig onChanged={onChanged} />,
    operations: TRADINGAGENTS_OPERATIONS,
  },
};

export function useMonitor(kind: EngineKind) {
  const [logLevel, setLogLevel] = useState("all");
  const state = useApi<EngineMonitor>(
    () => getEngineMonitor(kind, logLevel === "all" ? undefined : logLevel),
    [kind, logLevel],
  );
  return { ...state, logLevel, setLogLevel };
}

export function EnginePanel({ engine, monitor }: { engine: Engine; monitor: ReturnType<typeof useMonitor> }) {
  const t = useT();
  const { data, loading, error, refetch, logLevel, setLogLevel } = monitor;
  if (loading && !data) return <div className="panel panel-pad">{t("common.loading")}</div>;
  if (error) return <div className="panel panel-pad neg">{error}</div>;
  if (!data) return <div className="panel panel-pad muted">{t("common.empty")}</div>;

  const view = ENGINE_VIEWS[engine.engineKind];
  return (
    <>
      <EngineHeader
        kind={engine.engineKind}
        logo={view.logo}
        name={engine.name}
        sub={data.serviceUrl || engine.name}
        runtimeStatus={data.runtimeStatus}
        statusTiny={view.statusTiny}
        facts={snapshotFacts(data, t)}
        engineLabel={view.engineLabel}
        connectView={view.connectView(refetch)}
        configView={view.configView(refetch)}
        advancedView={
          <OperationsView
            kind={engine.engineKind}
            operations={view.operations}
            danger={ENGINE_DANGER_OPERATIONS}
            onChanged={refetch}
          />
        }
        estop={view.estop}
        onChanged={refetch}
      />
      <MonitorView data={data} logLevel={logLevel} onLevelChange={setLogLevel} />
    </>
  );
}
