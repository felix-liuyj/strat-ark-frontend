import { Badge } from "@/components/Badge";
import { useT } from "@/i18n/i18n";

/** 集群概览条（设计稿 .cluster-bar，data-rise order 0）。 */
export function ClusterBar() {
  const t = useT();
  return (
    <div className="panel cluster-bar" data-rise data-order={0}>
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
            Kubernetes · <span className="mono">stratark-prod</span>
          </div>
          <div className="tiny muted">{t("Region ap-southeast-1 · 4 节点 · 5 服务")}</div>
        </div>
      </div>
      <div style={{ width: 1, height: 30, background: "var(--line)" }} />
      <div className="cb-svc">
        <Badge variant="run" height={22}>
          Healthy
        </Badge>
        <span className="mono">freqtrade-orchestrator</span> <span className="muted">3/3</span>
      </div>
      <div className="cb-svc">
        <Badge variant="run" height={22}>
          Healthy
        </Badge>
        <span className="mono">tradingagents-worker</span> <span className="muted">4/4</span>
      </div>
      <div style={{ flex: 1 }} />
      <span className="tiny muted mono">{t("最近同步 10:41:08")}</span>
    </div>
  );
}
