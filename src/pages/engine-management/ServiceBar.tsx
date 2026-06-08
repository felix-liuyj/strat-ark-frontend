import { Badge, type BadgeVariant } from "@/components/Badge";
import { useT } from "@/i18n/i18n";
import type { Engine } from "@/types/engine";

/* 引擎运行状态 → Badge 变体 + 状态文案 key。 */
const STATUS_BADGE: Record<string, { variant: BadgeVariant; key: string }> = {
  running: { variant: "run", key: "engine.status.healthy" },
  degraded: { variant: "warn", key: "engine.status.degraded" },
  stopped: { variant: "neutral", key: "engine.status.stopped" },
  deploying: { variant: "dry", key: "engine.status.syncing" },
};

/** 服务连接概览条：渲染每个引擎的状态与 Deployment 名（数据来自 /engines）。 */
export function ServiceBar({ engines }: { engines: Engine[] }) {
  const t = useT();
  const namespace = engines[0]?.namespace ?? "stratark-prod";
  return (
    <div className="panel service-bar" data-rise data-order={0}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="ic ico-blue" style={{ width: 30, height: 30, borderRadius: 9, display: "grid", placeItems: "center" }}>
          <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <rect x="3" y="4" width="18" height="6" rx="2" />
            <rect x="3" y="14" width="18" height="6" rx="2" />
            <path d="M7 7h.01M7 17h.01" />
          </svg>
        </span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>
            {t("engine.serviceScope")} · <span className="mono">{namespace}</span>
          </div>
          <div className="tiny muted">{t("engine.serviceSummary")}</div>
        </div>
      </div>
      <div style={{ width: 1, height: 30, background: "var(--line)" }} />
      {engines.map((engine) => {
        const badge = STATUS_BADGE[engine.status] ?? STATUS_BADGE.running;
        return (
          <div className="sb-svc" key={engine.id}>
            <Badge variant={badge.variant} height={22}>
              {t(badge.key)}
            </Badge>
            <span className="mono">{engine.deploymentName}</span>{" "}
            <span className="muted">×{engine.replicasDesired}</span>
          </div>
        );
      })}
      <div style={{ flex: 1 }} />
      <span className="tiny muted mono">{t("engine.serviceLastCheck")}</span>
    </div>
  );
}
