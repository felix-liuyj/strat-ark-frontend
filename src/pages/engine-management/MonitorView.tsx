import { Link } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { CountUp } from "@/components/CountUp";
import { Meter } from "@/components/Meter";
import { Seg } from "@/components/Seg";
import { useT } from "@/i18n/i18n";
import type {
  AgentRow,
  BotRow,
  DepIcon,
  DepRow,
  LogLevel,
  LogLine,
  MetricCardData,
  MonitorData,
  PodRow,
  ResourceRow,
  Roster,
} from "@/pages/engine-management/data";

const LEVEL_LABEL: Record<LogLevel, string> = { info: "INFO", ok: "INFO", warn: "WARN", err: "ERROR", dbg: "DEBUG" };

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

function PodsTable({ title, pods }: { title: string; pods: PodRow[] }) {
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
            <th>Pod</th>
            <th>{t("engine.thNode")}</th>
            <th>{t("th.status")}</th>
            <th className="mono">CPU</th>
            <th className="mono">{t("engine.thMem")}</th>
            <th className="mono">{t("engine.thRestarts")}</th>
            <th>{t("engine.thUptime")}</th>
          </tr>
        </thead>
        <tbody>
          {pods.map((p) => (
            <tr className="row-hover" key={p.name}>
              <td className="mono tiny">{p.name}</td>
              <td className="tiny muted">{p.node}</td>
              <td>
                <span className="pod-st">
                  <span className="dot" style={{ background: p.status.color }} />
                  {p.status.label}
                </span>
              </td>
              <td className="mono tiny">{p.cpu}</td>
              <td className="mono tiny">{p.mem}</td>
              <td className="mono tiny" style={p.restartWarn ? { color: "var(--warn)" } : undefined}>
                {p.restarts}
              </td>
              <td className="tiny muted">{p.uptime}</td>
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
    case "text":
      return <>{icon.text}</>;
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
            {d.badge.label}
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
          {t("common.viewAll")}
        </Link>
      </div>
      {roster.items.map((b: BotRow, i) => (
        <div className="mc-row" key={i} style={b.dim ? { opacity: 0.7 } : undefined}>
          <span className="mci" style={b.symStyle}>
            {b.sym}
          </span>
          <div style={{ flex: 1 }}>
            <div className="mcn">{t(b.name)}</div>
            <div className="mcd">{t(b.sub)}</div>
          </div>
          <Badge variant={b.badge.variant} height={22} dot={b.badge.dot}>
            {b.badge.label}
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
              {a.letter}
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
        <Seg options={[t("common.all"), "WARN+", "ERROR"]} />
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
        <PodsTable title={data.podsTitle} pods={data.pods} />
        <ResourcePanel resources={data.resources} deps={data.deps} />
      </div>
      {data.roster.kind === "bots" ? <RosterBots roster={data.roster} /> : <RosterAgents roster={data.roster} />}
      <ServiceLogs logs={data.logs} />
    </>
  );
}
