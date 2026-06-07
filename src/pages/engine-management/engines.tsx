import { useT } from "@/i18n/i18n";
import { EngineHeader } from "@/pages/engine-management/EngineHeader";
import { MonitorView } from "@/pages/engine-management/MonitorView";
import { OperationsView } from "@/pages/engine-management/views/OperationsView";
import { FreqtradeConfig, FreqtradeConnect } from "@/pages/engine-management/views/FreqtradeViews";
import { TradingAgentsConfig, TradingAgentsConnect } from "@/pages/engine-management/views/TradingAgentsViews";
import {
  FREQTRADE_DANGER,
  FREQTRADE_MONITOR,
  FREQTRADE_OPERATIONS,
  TRADINGAGENTS_DANGER,
  TRADINGAGENTS_MONITOR,
  TRADINGAGENTS_OPERATIONS,
} from "@/pages/engine-management/data";

const FREQTRADE_LABEL = "engine.tabFreqtrade";
const TRADINGAGENTS_LABEL = "engine.tabTradingAgents";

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

export function FreqtradeEngine() {
  return (
    <>
      <EngineHeader
        logo={{ background: "rgba(59,130,246,.12)", color: "var(--blue-soft)", icon: FreqtradeLogo }}
        name="Freqtrade Orchestrator"
        sub="stratark-prod / deploy/freqtrade-orchestrator · freqtrade-orchestrator:2026.4.2"
        statusText="engine.status.runningHealthy"
        statusTiny="engine.ftStatusTiny"
        facts={[
          { k: "engine.fact.replicas", v: "3 / 3" },
          { k: "engine.fact.uptime", v: "6d 04h" },
          { k: "engine.fact.version", v: "2026.4.2" },
          { k: "engine.fact.rest", v: "200 OK", pos: true },
        ]}
        testLabel="orchestrator 84ms"
        engineLabel={FREQTRADE_LABEL}
        connectView={<FreqtradeConnect />}
        configView={<FreqtradeConfig />}
        advancedView={<OperationsView engineLabel={FREQTRADE_LABEL} operations={FREQTRADE_OPERATIONS} danger={FREQTRADE_DANGER} />}
        estop={{
          title: "engine.ftEstopTitle",
          body: "engine.ftEstopBody",
          okText: "engine.estopBtn",
          toast: "engine.ftEstopToast",
        }}
      />
      <MonitorView data={FREQTRADE_MONITOR} />
    </>
  );
}

export function TradingAgentsEngine() {
  const t = useT();
  return (
    <>
      <EngineHeader
        logo={{ background: "rgba(94,234,212,.12)", color: "var(--brand)", icon: TradingAgentsLogo }}
        name="TradingAgents Worker"
        sub="stratark-prod / deploy/tradingagents-worker · tradingagents-worker:2026.4.0"
        statusText="engine.status.runningHealthy"
        statusTiny="engine.taStatusTiny"
        facts={[
          { k: "engine.fact.replicas", v: "4 / 4" },
          { k: "engine.fact.uptime", v: "3d 02h" },
          { k: "engine.fact.version", v: "2026.4.0" },
          { k: "engine.fact.gateway", v: t("status.connected"), pos: true },
        ]}
        testLabel="gateway 142ms"
        engineLabel={TRADINGAGENTS_LABEL}
        connectView={<TradingAgentsConnect />}
        configView={<TradingAgentsConfig />}
        advancedView={
          <OperationsView engineLabel={TRADINGAGENTS_LABEL} operations={TRADINGAGENTS_OPERATIONS} danger={TRADINGAGENTS_DANGER} />
        }
        estop={{
          title: "engine.taEstopTitle",
          body: "engine.taEstopBody",
          okText: "engine.estopBtn",
          toast: "engine.taEstopToast",
        }}
      />
      <MonitorView data={TRADINGAGENTS_MONITOR} />
    </>
  );
}
