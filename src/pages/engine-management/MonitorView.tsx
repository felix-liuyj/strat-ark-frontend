import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { CountUp } from "@/components/CountUp";
import { Meter } from "@/components/Meter";
import { Seg } from "@/components/Seg";
import { useT } from "@/i18n/i18n";
import type {
  AgentRow,
  AgentIconName,
  BotRow,
  BotIconName,
  DepIcon,
  DepRow,
  LogLevel,
  LogLine,
  MetricCardData,
  MonitorData,
  ResourceRow,
  Roster,
  ServiceComponentRow,
} from "@/pages/engine-management/data";

const LEVEL_LABEL: Record<LogLevel, string> = { info: "INFO", ok: "INFO", warn: "WARN", err: "ERROR", dbg: "DEBUG" };

type MonitorIconName = BotIconName | AgentIconName;

const MONITOR_ICON_PATHS: Record<MonitorIconName, ReactNode> = {
  btc: (
    <>
      <path d="M10 5v14M14 5v14" />
      <path d="M8 7h6a2.5 2.5 0 0 1 0 5H8V7Z" />
      <path d="M8 12h7a2.5 2.5 0 0 1 0 5H8v-5Z" />
    </>
  ),
  eth: <path d="M12 2 5 12l7 4 7-4-7-10ZM5 12l7 10 7-10M12 16V2" />,
  sol: <path d="M7 6h12l-4 4H3l4-4ZM5 14h12l-4 4H1l4-4Z" />,
  market: <path d="M4 17l5-6 4 3 7-9M4 21h18" />,
  technical: <path d="M5 6h14M8 6v8M5 14h14M16 14v6" />,
  sentiment: <path d="M4 5h16v11H8l-4 4V5ZM9 10h.01M12 10h.01M15 10h.01" />,
  bull: <path d="M4 16l5-5 4 4 7-8M15 7h5v5" />,
  bear: <path d="M4 8l5 5 4-4 7 8M15 17h5v-5" />,
  trader: <path d="M12 4v16M8.5 8.5c1.8-1.6 6-1.2 6.3 1 .4 2.7-6.4 1.7-6 4.5.3 2.5 5.4 2.8 7 .4" />,
  risk: <path d="M12 3 5 6v5c0 4.1 2.7 7.6 7 9 4.3-1.4 7-4.9 7-9V6l-7-3ZM12 8v5M12 16h.01" />,
  portfolio: <path d="M9 6V4h6v2M4 8h16v12H4V8ZM4 12h16" />,
};

function MonitorIcon({ name }: { name: MonitorIconName }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      {MONITOR_ICON_PATHS[name]}
    </svg>
  );
}

function LinkArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M9 18l6-6-6-6M3 12h12" />
    </svg>
  );
}

function MetricCard({ m }: { m: MetricCardData }) {
  const t = useT();
  const v = m.value;
  const mvPos = v.kind === "static" && v.pos;
  return (
    <div className="panel metric">
      <div className="m-k">{t(m.k)}</div>
      <div className={`m-v ${mvPos ? "pos" : ""}`.trim()}>
        {v.kind === "count" ? (
          <>
            <CountUp value={v.value} dec={v.dec} comma={v.comma} />
            {v.suffix}
          </>
        ) : (
          <>
            {v.text}
            {v.unit && <span style={{ fontSize: 16 }}>{v.unit}</span>}
          </>
        )}
      </div>
      <div className="m-d">
        {m.detail.posText && <span className="pos">{t(m.detail.posText)}</span>}
        {t(m.detail.text)}
      </div>
    </div>
  );
}

function ComponentsTable({ title, components }: { title: string; components: ServiceComponentRow[] }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t(title)}</h3>
        <Badge variant="run" height={22}>
          {t("engine.allReady")}
        </Badge>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("engine.thComponent")}</th>
            <th>{t("engine.thEndpoint")}</th>
            <th>{t("th.status")}</th>
            <th className="mono">{t("engine.thLatency")}</th>
            <th className="mono">{t("engine.thVersion")}</th>
            <th className="mono">{t("engine.thLastCheck")}</th>
            <th>{t("engine.thUptime")}</th>
          </tr>
        </thead>
        <tbody>
          {components.map((component) => (
            <tr className="row-hover" key={component.name}>
              <td className="mono tiny">{component.name}</td>
              <td className="tiny muted">{component.endpoint}</td>
              <td>
                <span className="component-st">
                  <span className="dot" style={{ background: component.status.color }} />
                  {t(component.status.label)}
                </span>
              </td>
              <td className="mono tiny">{component.latency}</td>
              <td className="mono tiny">{component.version}</td>
              <td className="mono tiny">{component.lastCheck}</td>
              <td className="tiny muted">{component.uptime}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DepIconNode({ icon }: { icon: DepIcon }) {
  switch (icon.kind) {
    case "db":
      return (
        <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
        </svg>
      );
    case "gateway":
      return (
        <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      );
    case "feed":
      return (
        <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M3 17l5-6 4 4 7-9" />
        </svg>
      );
    case "exchange":
      return (
        <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M4 7h14M15 4l3 3-3 3M20 17H6M9 14l-3 3 3 3" />
        </svg>
      );
    case "vector":
      return (
        <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <circle cx="6" cy="6" r="2" />
          <circle cx="18" cy="7" r="2" />
          <circle cx="11" cy="18" r="2" />
          <path d="M8 7l8 1M7 8l4 10M17 9l-6 9" />
        </svg>
      );
  }
}

function ResourcePanel({ resources, deps }: { resources: ResourceRow[]; deps: DepRow[] }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.resources")}</h3>
      </div>
      {resources.map((r) => (
        <div className="risk-row" key={r.label}>
          <span className="rl">{t(r.label)}</span>
          <Meter width={r.width} color={r.color} />
          <span className="rv">{r.value}</span>
        </div>
      ))}
      <div className="card-head" style={{ margin: "18px 0 4px" }}>
        <h3>{t("engine.dependencies")}</h3>
      </div>
      {deps.map((d, i) => (
        <div className="dep" key={i}>
          <span className="di">
            <DepIconNode icon={d.icon} />
          </span>
          <span className="dn">
            {t(d.name)}
            {d.meta && (
              <>
                {" "}
                <span className="dm">{t(d.meta)}</span>
              </>
            )}
          </span>
          <Badge variant={d.badge.variant} height={20}>
            {t(d.badge.label)}
          </Badge>
        </div>
      ))}
    </div>
  );
}

function RosterBots({ roster }: { roster: Extract<Roster, { kind: "bots" }> }) {
  const t = useT();
  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t(roster.title)}</h3>
        <Link className="ch-act" style={{ color: "var(--brand)" }} to={roster.linkTo}>
          {t("engine.viewAllBots")}
          <LinkArrowIcon />
        </Link>
      </div>
      {roster.items.map((b: BotRow, i) => (
        <div className="mc-row" key={i} style={b.dim ? { opacity: 0.7 } : undefined}>
          <span className="mci" style={b.symStyle}>
            <MonitorIcon name={b.icon} />
          </span>
          <div style={{ flex: 1 }}>
            <div className="mcn">{b.name}</div>
            <div className="mcd">{t(b.sub)}</div>
          </div>
          <Badge variant={b.badge.variant} height={22} dot={b.badge.dot}>
            {t(b.badge.label)}
          </Badge>
        </div>
      ))}
    </div>
  );
}

function RosterAgents({ roster }: { roster: Extract<Roster, { kind: "agents" }> }) {
  const t = useT();
  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t(roster.title)}</h3>
        <Badge variant="run" height={22}>
          {t(roster.badgeLabel)}
        </Badge>
      </div>
      <div className="agents">
        {roster.items.map((a: AgentRow, i) => (
          <div className="agent" key={i}>
            <span className="ab" style={a.style}>
              <MonitorIcon name={a.icon} />
            </span>
            <div className="ad">
              <div className="an">{t(a.name)}</div>
              <div className="ar">{t(a.role)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ServiceLogs({ logs }: { logs: LogLine[] }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.serviceLogs")}</h3>
        <Seg options={[t("common.all"), t("engine.logWarnPlus"), t("engine.logError")]} />
      </div>
      <div className="logc">
        {logs.map((l, i) => (
          <div className="ll" key={i}>
            <span className="lt">{l.time}</span>{" "}
            <span className={`lv ${l.level}`}>{LEVEL_LABEL[l.level]}</span>{" "}
            <span className="msg">{l.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 引擎监控视图（设计稿 eng-view[data-view=monitor]，始终内联展示）。 */
export function MonitorView({ data }: { data: MonitorData }) {
  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        {data.metrics.map((m, i) => (
          <MetricCard key={i} m={m} />
        ))}
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr", marginBottom: 16 }}>
        <ComponentsTable title={data.componentsTitle} components={data.components} />
        <ResourcePanel resources={data.resources} deps={data.deps} />
      </div>
      {data.roster.kind === "bots" ? <RosterBots roster={data.roster} /> : <RosterAgents roster={data.roster} />}
      <ServiceLogs logs={data.logs} />
    </>
  );
}
