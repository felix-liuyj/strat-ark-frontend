import { Badge, type BadgeVariant } from "@/components/Badge";
import { useT } from "@/i18n/i18n";
import type { EngineDependency, EngineLog, EngineMonitor } from "@/types/engine";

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

function MetricCard({ metric }: { metric: Record<string, string> }) {
  return (
    <div className="panel metric">
      <div className="m-k">{metric.key}</div>
      <div className="m-v">{metric.value}</div>
      <div className="m-d">{metric.detail}</div>
    </div>
  );
}

/* 键值行（连接面板用，避免依赖额外 CSS 类）。 */
function KvRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, padding: "7px 0", borderTop: "1px solid var(--line)" }}>
      <span className="tiny muted">{label}</span>
      <span className={mono ? "mono tiny" : "tiny"} style={{ textAlign: "right", wordBreak: "break-all" }}>
        {value}
      </span>
    </div>
  );
}

/* 服务连接面板：连接状态 / 服务地址 / 延迟 / 运行状态 / 队列 / 错误率 / 同步时间。 */
function ConnectionPanel({ data }: { data: EngineMonitor }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.connection")}</h3>
        <Badge variant={data.connected ? "run" : "neutral"} height={22} dot={data.connected}>
          {data.connected ? t("engine.connected") : t("engine.disconnected")}
        </Badge>
      </div>
      <KvRow label={t("engine.serviceUrl")} value={data.serviceUrl || "—"} mono />
      <KvRow label={t("engine.latency")} value={data.latencyMs != null ? `${data.latencyMs}ms` : "—"} mono />
      <KvRow label={t("th.status")} value={t(`engine.status.${data.runtimeStatus}`)} mono />
      <KvRow label={t("engine.fact.queue")} value={String(data.queueDepth ?? "—")} mono />
      <KvRow label={t("engine.fact.errorRate")} value={data.errorRate || "—"} mono />
      <KvRow label={t("engine.fact.synced")} value={data.syncedAt.slice(11, 19)} mono />
    </div>
  );
}

/* 外部依赖健康度面板。 */
function DependencyPanel({ dependencies }: { dependencies: EngineDependency[] }) {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("engine.dependencies")}</h3>
      </div>
      {dependencies.length === 0 && <div className="tiny muted">{t("common.empty")}</div>}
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

/** 引擎监控视图（纯服务连接）：指标卡 + 连接 / 依赖 + 日志（数据来自 getEngineMonitor）。 */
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
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 16 }}>
        <ConnectionPanel data={data} />
        <DependencyPanel dependencies={data.dependencies} />
      </div>
      <ServiceLogs logs={data.logs} logLevel={logLevel} onLevelChange={onLevelChange} />
    </>
  );
}
