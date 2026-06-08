import { Badge, type BadgeVariant } from "@/components/Badge";
import { Meter } from "@/components/Meter";
import { useT } from "@/i18n/i18n";
import type {
  EngineDependency,
  EngineLog,
  EngineMonitor,
  EnginePod,
  EngineResourceUsage,
} from "@/types/engine";

/* 后端日志级别 → 展示标签 + 颜色 class（对齐 .logc .lv.*）。 */
const LOG_LEVEL_LABEL: Record<string, string> = { info: "INFO", ok: "INFO", warn: "WARN", err: "ERROR", error: "ERROR", dbg: "DEBUG", debug: "DEBUG" };
const LOG_LEVEL_CLASS: Record<string, string> = { info: "info", ok: "ok", warn: "warn", err: "err", error: "err", dbg: "dbg", debug: "dbg" };

/* 依赖健康状态 → Badge 变体 + 状态文案 key。 */
function depBadge(status: string): { variant: BadgeVariant; key: string } {
  const s = status.toLowerCase();
  if (s === "healthy") return { variant: "run", key: "engine.status.healthy" };
  if (s === "degraded") return { variant: "warn", key: "engine.status.degraded" };
  return { variant: "neutral", key: "engine.status.stopped" };
}

/* Pod 状态 → 状态点颜色。 */
function podDotColor(status: string): string {
  const s = status.toLowerCase();
  if (s === "running") return "var(--success)";
  if (s === "scaling" || s === "pending") return "var(--warn)";
  return "var(--text-mut)";
}

/* 依赖类型 → 内嵌 SVG 图标。 */
function DepIconNode({ kind }: { kind: string }) {
  if (kind === "gateway") {
    return (
      <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
    );
  }
  if (kind === "feed") {
    return (
      <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <path d="M3 17l5-6 4 4 7-9" />
      </svg>
    );
  }
  if (kind === "exchange") {
    return (
      <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <path d="M4 7h14M15 4l3 3-3 3M20 17H6M9 14l-3 3 3 3" />
      </svg>
    );
  }
  if (kind === "vector") {
    return (
      <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <circle cx="6" cy="6" r="2" />
        <circle cx="18" cy="7" r="2" />
        <circle cx="11" cy="18" r="2" />
        <path d="M8 7l8 1M7 8l4 10M17 9l-6 9" />
      </svg>
    );
  }
  return (
    <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
    </svg>
  );
}

/* 资源百分比 → 进度条配色（高占用偏暖色）。 */
function resourceColor(percent: number): string {
  if (percent >= 80) return "var(--warn)";
  if (percent >= 50) return "var(--brand)";
  return "var(--blue-soft)";
}

function MetricCard({ metric }: { metric: Record<string, string> }) {
  return (
    <div className="panel metric">
      <div className="m-k">{metric.key}</div>
      <div className="m-v">{metric.value}</div>
      <div className="m-d">{metric.detail}</div>
    </div>
  );
}

function PodsTable({ pods }: { pods: EnginePod[] }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.podsTitle")}</h3>
        <Badge variant="run" height={22}>
          {t("engine.allReady")}
        </Badge>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("engine.thPod")}</th>
            <th>{t("engine.thNode")}</th>
            <th>{t("th.status")}</th>
            <th className="mono">{t("engine.thCpu")}</th>
            <th className="mono">{t("engine.thMem")}</th>
            <th className="mono">{t("engine.thRestarts")}</th>
            <th>{t("engine.thUptime")}</th>
          </tr>
        </thead>
        <tbody>
          {pods.length === 0 && (
            <tr>
              <td colSpan={7} className="muted" style={{ textAlign: "center", padding: "20px 0" }}>
                {t("common.empty")}
              </td>
            </tr>
          )}
          {pods.map((pod) => (
            <tr className="row-hover" key={pod.name}>
              <td className="mono tiny">{pod.name}</td>
              <td className="tiny muted">{pod.node}</td>
              <td>
                <span className="component-st">
                  <span className="dot" style={{ background: podDotColor(pod.status) }} />
                  {pod.status}
                </span>
              </td>
              <td className="mono tiny">{pod.cpu}</td>
              <td className="mono tiny">{pod.mem}</td>
              <td className="mono tiny">{pod.restarts}</td>
              <td className="tiny muted">{pod.uptime}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResourcePanel({ resources, dependencies }: { resources: EngineResourceUsage[]; dependencies: EngineDependency[] }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.resources")}</h3>
      </div>
      {resources.map((res) => (
        <div className="risk-row" key={res.label}>
          <span className="rl">{res.label}</span>
          <Meter width={`${res.percent}%`} color={resourceColor(res.percent)} />
          <span className="rv">{res.value}</span>
        </div>
      ))}
      <div className="card-head" style={{ margin: "18px 0 4px" }}>
        <h3>{t("engine.dependencies")}</h3>
      </div>
      {dependencies.map((dep) => {
        const badge = depBadge(dep.status);
        return (
          <div className="dep" key={dep.name}>
            <span className="di">
              <DepIconNode kind={dep.kind} />
            </span>
            <span className="dn">
              {dep.name}
              {dep.latency && (
                <>
                  {" "}
                  <span className="dm">{dep.latency}</span>
                </>
              )}
            </span>
            <Badge variant={badge.variant} height={20}>
              {t(badge.key)}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}

function ServiceLogs({ logs, logLevel, onLevelChange }: { logs: EngineLog[]; logLevel: string; onLevelChange: (level: string) => void }) {
  const t = useT();
  const options: { value: string; label: string }[] = [
    { value: "all", label: t("common.all") },
    { value: "warn", label: t("engine.logWarnPlus") },
    { value: "err", label: t("engine.logError") },
  ];
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.serviceLogs")}</h3>
        <div className="seg">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={logLevel === opt.value ? "on" : ""}
              onClick={() => onLevelChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <div className="logc">
        {logs.length === 0 && <div className="ll muted">{t("common.empty")}</div>}
        {logs.map((log, index) => {
          const lvl = log.level.toLowerCase();
          return (
            <div className="ll" key={index}>
              <span className="lt">{log.timestamp.slice(11, 19)}</span>{" "}
              <span className={`lv ${LOG_LEVEL_CLASS[lvl] ?? "info"}`}>{LOG_LEVEL_LABEL[lvl] ?? log.level.toUpperCase()}</span>{" "}
              <span className="msg">{log.message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 引擎监控视图：指标卡 + Pods + 资源 / 依赖 + 日志（数据来自 getEngineMonitor）。 */
export function MonitorView({
  data,
  logLevel,
  onLevelChange,
}: {
  data: EngineMonitor;
  logLevel: string;
  onLevelChange: (level: string) => void;
}) {
  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        {data.metrics.map((metric, index) => (
          <MetricCard key={index} metric={metric} />
        ))}
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr", marginBottom: 16 }}>
        <PodsTable pods={data.pods} />
        <ResourcePanel resources={data.resources} dependencies={data.dependencies} />
      </div>
      <ServiceLogs logs={data.logs} logLevel={logLevel} onLevelChange={onLevelChange} />
    </>
  );
}
