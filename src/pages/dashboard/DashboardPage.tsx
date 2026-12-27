import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { getDashboardOverview } from "@/api/dashboard";
import { useT } from "@/i18n/i18n";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { BalanceHistory } from "@/pages/dashboard/BalanceHistory";
import type {
  DashboardBot,
  DashboardMetric,
  DashboardOverview,
  DashboardSignal,
  DashboardTopbar,
} from "@/types/dashboard";
import "@/pages/dashboard/dashboard.css";

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

type BotIconKind = "trend" | "mean" | "breakout";
type MetricIconKind = "wallet" | "exposure" | "up" | "down";

const BOT_ICON_KINDS: BotIconKind[] = ["trend", "mean", "breakout"];
const METRIC_ICON_KINDS: MetricIconKind[] = ["wallet", "up", "exposure", "down"];
const BOT_STATUS_KEY: Record<string, string> = {
  dry: "dashboard.modeDry",
  dry_run: "dashboard.modeDry",
  running: "status.running",
  stopped: "status.stopped",
  unknown: "bots.unknown",
};
const DIR_KEY: Record<string, string> = {
  long: "signals.side.long",
  neutral: "signals.side.neutral",
  short: "signals.side.short",
};
const SIGNAL_SOURCE_KEY: Record<string, string> = {
  ai: "signals.source.ai",
  ai_strategy: "signals.source.aiStrategy",
  manual: "signals.source.manual",
  strategy: "signals.source.strategy",
  webhook: "signals.source.webhook",
};
const SIGNAL_STATUS_KEY: Record<string, string> = {
  approved: "status.approved",
  executed: "signals.filterExecuted",
  expired: "status.expired",
  generated: "signals.status.generated",
  pending: "status.pending",
  rejected: "status.rejected",
  reviewed: "signals.status.reviewed",
};
const METRIC_TONE_CLASS: Record<string, string> = {
  brand: "ico-brand",
  positive: "ico-green",
  negative: "ico-amber",
  warn: "ico-amber",
  muted: "ico-blue",
};

function botIconKind(icon: string, index: number): BotIconKind {
  return (BOT_ICON_KINDS as string[]).includes(icon) ? (icon as BotIconKind) : BOT_ICON_KINDS[index % 3];
}

function botStatusVariant(status: string): BadgeVariant {
  if (status === "running") return "run";
  if (status === "dry" || status === "dry_run") return "dry";
  return "neutral";
}

function directionClass(direction: string): string {
  if (direction === "long") return "pos";
  if (direction === "short") return "neg";
  return "muted";
}

function riskVariant(riskKey: string): BadgeVariant {
  const key = riskKey.toLowerCase();
  if (key.includes("low")) return "run";
  if (key.includes("high")) return "live";
  return "warn";
}

function statusVariant(status: string): BadgeVariant {
  if (status === "approved" || status === "executed") return "run";
  if (status === "generated" || status === "reviewed" || status === "pending") return "dry";
  return "neutral";
}

function localizedValue(value: string, t: (key: string) => string): string {
  return value.replace(/(?:dashboard|signals|status|strategy|bots)\.[A-Za-z0-9.]+/g, (key) => t(key));
}

/** 把 sparkline 数值序列转为 0..200 × 0..30 视口内的折线 path d。 */
function sparkPath(values: number[]): string {
  if (values.length < 2) return "M0,15 L200,15";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = 200 / (values.length - 1);
  return values
    .map((value, index) => {
      const x = Math.round(index * step);
      const y = Math.round(28 - ((value - min) / span) * 26);
      return `${index === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
}

/** 顶栏右侧：总权益 / 今日盈亏 / 模式标识 / 通知铃。 */
const modeKey = { live: "dashboard.modeLive", dry: "dashboard.modeDry", mixed: "dashboard.mixed", idle: "dashboard.idle" };

function pnlClass(label?: string) {
  if (!label || label === "—") return "muted";
  return label.startsWith("-") ? "neg" : "pos";
}

function TopbarRight({ topbar }: { topbar: DashboardTopbar | null }) {
  const t = useT();
  const live = topbar?.mode === "live" || topbar?.mode === "mixed";
  return (
    <>
      <div className="tb-stat">
        <span className="k">{t("dashboard.totalEquity")}</span>
        <span className="v">{topbar?.totalEquityLabel ?? "—"}</span>
      </div>
      <div className="tb-stat">
        <span className="k">{t("dashboard.todayPnl")}</span>
        <span className={`v ${pnlClass(topbar?.todayPnlLabel)}`}>{topbar?.todayPnlLabel ?? "—"}</span>
      </div>
      <span className={`mode-pill dashboard-mode ${live ? "mode-live" : "mode-dry"}`}>
        <span className="dot" />
        {topbar ? t(modeKey[topbar.mode]) : "—"}
      </span>
      <Link className="icon-btn" aria-label={t("a11y.notifications")} to="/notifications">
        {(topbar?.unreadNotifications ?? 0) > 0 && <span className="ping" />}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
      </Link>
    </>
  );
}

function BotIcon({ kind }: { kind: BotIconKind }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      {kind === "trend" && <path d="M4 16l5-5 4 4 7-8M16 7h4v4" />}
      {kind === "mean" && (
        <>
          <path d="M4 12c2.8-5.4 6.2-5.4 8 0s5.2 5.4 8 0" />
          <path d="M4 17h16M4 7h16" />
        </>
      )}
      {kind === "breakout" && (
        <>
          <path d="M4 17h16M7 17V9M12 17V5M17 17v-7" />
          <path d="M12 5l3 3M12 5 9 8" />
        </>
      )}
    </svg>
  );
}

function MetricIcon({ kind }: { kind: MetricIconKind }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      {kind === "wallet" && <path d="M4 7h16v12H4zM4 7l3-3h10l3 3M16 13h3" />}
      {kind === "exposure" && <path d="M4 12h6l2-4 3 8 2-4h3" />}
      {kind === "up" && <path d="M3 17l5-6 4 4 7-9" />}
      {kind === "down" && (
        <>
          <path d="M3 7l5 6 4-4 9 9" />
          <path d="M21 18v-5h-5" />
        </>
      )}
    </svg>
  );
}

function MetricCard({ metric, index }: { metric: DashboardMetric; index: number }) {
  const t = useT();
  const tone = METRIC_TONE_CLASS[metric.tone] ?? "ico-brand";
  const color = metric.tone === "negative" ? "neg" : metric.tone === "positive" ? "pos" : "";
  return (
    <div className="panel metric" data-rise data-order={index < 2 ? 1 : 2}>
      <div className="m-k">
        <span className={`ic ${tone}`}>
          <MetricIcon kind={METRIC_ICON_KINDS[index % METRIC_ICON_KINDS.length]} />
        </span>
        {t(metric.labelKey)}
      </div>
      <div className={`m-v ${color}`}>{metric.valueLabel}</div>
      <div className="m-d">
        <span className="muted">{localizedValue(metric.changeLabel, t)}{metric.key === "todayPnl" && " · UTC"}</span>
      </div>
      {metric.sparkline.length > 1 && <svg className="spark" viewBox="0 0 200 30" preserveAspectRatio="none">
        <path d={sparkPath(metric.sparkline)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      </svg>}
    </div>
  );
}

function BotRow({ bot, index }: { bot: DashboardBot; index: number }) {
  const t = useT();
  return (
    <Link className="bot-row" to={`/bot-detail?id=${bot.id}`}>
      <div className="bot-ico">
        <BotIcon kind={botIconKind(bot.icon, index)} />
      </div>
      <div className="bot-meta">
        <div className="bn">{bot.name}</div>
        <div className="bs">{bot.subtitle}</div>
      </div>
      <span style={{ marginLeft: "auto" }}>
        <Badge variant={botStatusVariant(bot.status)} height={22}>
          {t(BOT_STATUS_KEY[bot.status] ?? bot.status)}
        </Badge>
      </span>
      <div className="bot-num">
        <div className={`bp ${pnlClass(bot.pnlLabel)}`}>{bot.pnlLabel}</div>
        <div className="tiny muted">
          {bot.positionsCount ?? "—"} {t("dashboard.positionsUnit")}
        </div>
      </div>
    </Link>
  );
}

function SignalRow({ signal }: { signal: DashboardSignal }) {
  const t = useT();
  return (
    <tr className="row-hover">
      <td className="mono">{signal.time}</td>
      <td className="sym">{signal.symbol}</td>
      <td className={directionClass(signal.direction)}>{t(DIR_KEY[signal.direction] ?? signal.direction)}</td>
      <td>{t(SIGNAL_SOURCE_KEY[signal.source] ?? signal.source)}</td>
      <td className="mono">{signal.confidenceLabel}</td>
      <td>
        <Badge variant={riskVariant(signal.riskLevelKey)} height={22}>
          {t(signal.riskLevelKey)}
        </Badge>
      </td>
      <td>
        <Badge variant={statusVariant(signal.status)} height={22}>
          {t(SIGNAL_STATUS_KEY[signal.status] ?? signal.status)}
        </Badge>
      </td>
    </tr>
  );
}

function DashboardBody({ data }: { data: DashboardOverview }) {
  const t = useT();
  return (
    <>
      {data.tradingUnavailable && <p className="panel panel-pad neg" style={{ marginBottom: 16 }} role="alert">{t("dashboard.tradingUnavailable")}</p>}
      <div
        className="panel panel-pad risk-banner" data-risk={data.risk.status}
        data-rise
        data-order={0}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          marginBottom: 18,

        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 13,
              background: "var(--line)",
              display: "grid",
              placeItems: "center",
              color: data.risk.status === "healthy" ? "var(--success)" : "var(--warn)",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
              <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />
              <path d={data.risk.status === "healthy" ? "M9 12l2 2 4-4" : "M12 7v6m0 3v1"} />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".06em" }}>
              {t("dashboard.riskStatus")}
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19 }}>
              {t(data.risk.headlineKey)}{" "}
              <Link className="mini-btn" to="/risk">{t("dashboard.riskCheck")}</Link>
            </div>
          </div>
        </div>
        <div className="dashboard-limits">
          {data.risk.limits.map((limit) => (
            <div key={limit.key} className={limit.safe ? "" : "neg"}>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t(limit.labelKey)}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                {limit.currentLabel} <span className="muted">/ {limit.limitLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- KPI 指标 ---- */}
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        {data.metrics.map((metric, index) => (
          <MetricCard key={metric.key} metric={metric} index={index} />
        ))}
      </div>

      <div className="grid dashboard-summary">
        <BalanceHistory history={data.equityHistory ?? []} />

        {/* AI 市场概要 */}
        <div className="panel card" data-rise data-order={3}>
          <div className="card-head">
            <h3>{t("dashboard.aiMarketSummary")}</h3>
            {data.aiSummary.updatedLabel && <Badge variant="dry">{data.aiSummary.updatedLabel}</Badge>}
          </div>
          {data.aiSummary.summary ? <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "6px 0 16px", borderBottom: "1px solid var(--line)" }}>
            <div style={{ position: "relative", width: 62, height: 62, display: "grid", placeItems: "center", flex: "none" }}>
              <svg viewBox="0 0 60 60" width="62" height="62">
                <circle cx="30" cy="30" r="25" stroke="rgba(148,163,184,.16)" strokeWidth={5} fill="none" />
                <circle
                  cx="30"
                  cy="30"
                  r="25"
                  stroke="#5EEAD4"
                  strokeWidth={5}
                  fill="none"
                  strokeLinecap="round"
                  transform="rotate(-90 30 30)"
                  strokeDasharray={157}
                  strokeDashoffset={157 * (1 - data.aiSummary.confidencePct / 100)}
                />
              </svg>
              <span className="mono" style={{ position: "absolute", fontSize: 13, fontWeight: 700 }}>
                {data.aiSummary.confidencePct}%
              </span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "var(--text-mut)" }}>{t("dashboard.overallBias")}</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: "var(--brand)" }}>
                {data.aiSummary.bias}
              </div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "var(--text-dim)", lineHeight: 1.65, margin: "14px 0" }}>{data.aiSummary.summary}</p>
          {data.aiSummary.focusSymbols.map((symbol) => (
            <div className="kv" key={symbol}>
              <span className="k">{symbol}</span>
            </div>
          ))}
          </> : <p className="tiny muted">{t("dashboard.noReport")}</p>}
          <Link className="btn btn-ghost btn-sm" to="/ai-research" style={{ width: "100%", marginTop: 14 }}>
            {t("dashboard.openAiRoom")}
            <ArrowRightIcon />
          </Link>
        </div>
      </div>

      {/* ---- 底部：机器人 + 信号 ---- */}
      <div className="grid dashboard-latest">
        <div className="panel card" data-rise data-order={4}>
          <div className="card-head">
            <h3>{t("dashboard.activeBots")}</h3>
            <Link className="ch-act" style={{ color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 5 }} to="/bots">
              {t("common.viewAll")}
              <ArrowRightIcon />
            </Link>
          </div>
          <div className="grid" style={{ gap: 10 }}>
            {data.bots.length > 0 ? (
              data.bots.map((bot, index) => <BotRow key={bot.id} bot={bot} index={index} />)
            ) : (
              <div className="tiny muted" style={{ padding: "18px 0" }}>{t("common.empty")}</div>
            )}
          </div>
        </div>

        <div className="panel card" data-rise data-order={4}>
          <div className="card-head">
            <h3>{t("dashboard.latestSignals")}</h3>
            <Link className="ch-act" style={{ color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 5 }} to="/signals">
              {t("dashboard.openSignalCenter")}
              <ArrowRightIcon />
            </Link>
          </div>
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("th.time")}</th>
                <th>{t("th.pair")}</th>
                <th>{t("th.side")}</th>
                <th>{t("th.source")}</th>
                <th>{t("th.confidence")}</th>
                <th>{t("th.risk")}</th>
                <th>{t("th.status")}</th>
              </tr>
            </thead>
            <tbody>
              {data.signals.length > 0 ? (
                data.signals.map((signal) => <SignalRow key={signal.id} signal={signal} />)
              ) : (
                <tr><td className="tiny muted" colSpan={7}>{t("common.empty")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---- 当前持仓 ---- */}
      <div className="panel card" data-rise data-order={5}>
        <div className="card-head">
          <h3>{t("dashboard.openPositions")}</h3>
          <span className="tiny muted">
            {data.tradingUnavailable ? "—" : data.positions.length} {t("dashboard.positionsUnit")}
          </span>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("th.pair")}</th>
              <th>{t("th.side")}</th>
              <th>{t("dashboard.thEntryPrice")}</th>
              <th>{t("dashboard.thMarkPrice")}</th>
              <th>{t("th.size")}</th>
              <th>{t("dashboard.thValue")}</th>
              <th>{t("dashboard.thUnrealizedPnl")}</th>
              <th>{t("dashboard.thBot")}</th>
            </tr>
          </thead>
          <tbody>
            {data.positions.length > 0 ? (
              data.positions.map((position, index) => (
                <tr className="row-hover" key={`${position.symbol}-${index}`}>
                  <td className="sym">{position.symbol}<div className="tiny muted">{t(position.runMode === "live" ? "dashboard.modeLive" : "dashboard.modeDry")}</div></td>
                  <td className={directionClass(position.direction)}>{t(DIR_KEY[position.direction] ?? position.direction)}</td>
                  <td className="mono">{position.entryPriceLabel}</td>
                  <td className="mono">{position.markPriceLabel}</td>
                  <td className="mono">{position.sizeLabel}</td>
                  <td className="mono">{position.valueLabel}</td>
                  <td className={`mono ${pnlClass(position.pnlLabel)}`}>{position.pnlLabel}</td>
                  <td className="tiny muted">{position.botName}</td>
                </tr>
              ))
            ) : (
              <tr><td className="tiny muted" colSpan={8}>{t(data.tradingUnavailable ? "dashboard.tradingUnavailable" : "common.empty")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 风险声明 footer */}
      <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={6}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        <p className="risk-note">
          <b>{t(modeKey[data.topbar.mode])}</b> · {t("dashboard.riskNote")}
        </p>
      </div>
    </>
  );
}

/** 顶栏副标题时间戳（本地时区，加载时刻）。 */
function formatNowLabel(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const tzMinutes = -d.getTimezoneOffset();
  const sign = tzMinutes >= 0 ? "+" : "-";
  const tzHours = Math.abs(tzMinutes) / 60;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} UTC${sign}${tzHours}`;
}

/** Dashboard 仪表盘：风控横幅、KPI、AI 概要、机器人、信号、持仓，数据取自 /dashboard/overview。 */
export function DashboardPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const { data, loading, error, refetch } = useApi<DashboardOverview>(() => getDashboardOverview(), []);
  const subtitle = useMemo(() => `${t("dashboard.subtitle")} · ${formatNowLabel()}`, [t]);

  return (
    <>
      <Topbar title={t("dashboard.title")} subtitle={subtitle} right={<TopbarRight topbar={data?.topbar ?? null} />} />
      <div className="content pg-dashboard" ref={contentRef}>
        <div className="dashboard-refresh">
          {error && <span role="alert" className="neg">{t("dashboard.failed")}</span>}
          <button type="button" className="mini-btn" disabled={loading} onClick={refetch}>
            {t(loading ? "common.loading" : "dashboard.refresh")}
          </button>
        </div>
        {loading && !data && <div className="panel panel-pad">{t("common.loading")}</div>}
        {data && <DashboardBody data={data} />}
      </div>
    </>
  );
}
