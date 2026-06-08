import { useRef } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { getDashboardOverview } from "@/api/dashboard";
import { useT } from "@/i18n/i18n";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { Seg } from "@/components/Seg";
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
const METRIC_TONE_CLASS: Record<string, string> = {
  brand: "ico-brand",
  positive: "ico-green",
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
function TopbarRight({ topbar }: { topbar: DashboardTopbar | null }) {
  const t = useT();
  const pnlPositive = (topbar?.todayPnlPct ?? 0) >= 0;
  return (
    <>
      <div className="tb-stat">
        <span className="k">{t("dashboard.totalEquity")}</span>
        <span className="v">{topbar?.totalEquityLabel ?? "—"}</span>
      </div>
      <div className="tb-stat">
        <span className="k">{t("dashboard.todayPnl")}</span>
        <span className={`v ${pnlPositive ? "pos" : "neg"}`}>{topbar?.todayPnlLabel ?? "—"}</span>
      </div>
      <span className={`mode-pill ${topbar?.mode === "live" ? "mode-live" : "mode-dry"}`}>
        <span className="dot" />
        {t(topbar?.mode === "live" ? "dashboard.modeLive" : "dashboard.modeDry")}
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
  const positive = metric.tone === "positive" || metric.tone === "brand";
  return (
    <div className="panel metric" data-rise data-order={index < 2 ? 1 : 2}>
      <div className="m-k">
        <span className={`ic ${tone}`}>
          <MetricIcon kind={METRIC_ICON_KINDS[index % METRIC_ICON_KINDS.length]} />
        </span>
        {t(metric.labelKey)}
      </div>
      <div className={`m-v ${positive ? "pos" : ""}`}>{metric.valueLabel}</div>
      <div className="m-d">
        <span className={positive ? "pos" : "muted"}>{metric.changeLabel}</span>
      </div>
      <svg className="spark" viewBox="0 0 200 30" preserveAspectRatio="none">
        <path d={sparkPath(metric.sparkline)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      </svg>
    </div>
  );
}

function BotRow({ bot, index }: { bot: DashboardBot; index: number }) {
  const t = useT();
  return (
    <div className="bot-row">
      <div className="bot-ico">
        <BotIcon kind={botIconKind(bot.icon, index)} />
      </div>
      <div className="bot-meta">
        <div className="bn">{bot.name}</div>
        <div className="bs">{bot.subtitle}</div>
      </div>
      <span style={{ marginLeft: "auto" }}>
        <Badge variant={botStatusVariant(bot.status)} height={22}>
          {bot.status}
        </Badge>
      </span>
      <div className="bot-num" style={{ marginLeft: 14 }}>
        <div className="bp pos">{bot.pnlLabel}</div>
        <div className="tiny muted">{t(bot.positionsLabelKey)}</div>
      </div>
    </div>
  );
}

function SignalRow({ signal }: { signal: DashboardSignal }) {
  const t = useT();
  return (
    <tr className="row-hover">
      <td className="mono">{signal.time}</td>
      <td className="sym">{signal.symbol}</td>
      <td className={directionClass(signal.direction)}>{signal.direction}</td>
      <td>{signal.source}</td>
      <td className="mono">{signal.confidenceLabel}</td>
      <td>
        <Badge variant={riskVariant(signal.riskLevelKey)} height={22}>
          {t(signal.riskLevelKey)}
        </Badge>
      </td>
      <td>
        <Badge variant={statusVariant(signal.status)} height={22}>
          {signal.status}
        </Badge>
      </td>
    </tr>
  );
}

function DashboardBody({ data }: { data: DashboardOverview }) {
  const t = useT();
  return (
    <>
      {/* ---- 风险状态优先（risk-first 原则） ---- */}
      <div
        className="panel panel-pad risk-banner"
        data-rise
        data-order={0}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          marginBottom: 18,
          borderColor: "rgba(34,197,94,.28)",
          background: "linear-gradient(180deg,rgba(34,197,94,.06),rgba(var(--tint),.6))",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 13,
              background: "rgba(34,197,94,.14)",
              display: "grid",
              placeItems: "center",
              color: "var(--success)",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
              <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".06em" }}>
              {t("dashboard.riskStatus")}
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19 }}>
              {t(data.risk.headlineKey)}{" "}
              <span className="badge badge-run" style={{ marginLeft: 8 }}>
                <span className="dot" />
                {t(data.risk.statusKey)}
              </span>
            </div>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 30 }}>
          {data.risk.limits.map((limit) => (
            <div key={limit.key}>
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

      {/* ---- 主网格：权益曲线（装饰，dashboard overview 不含序列）+ AI 概要 ---- */}
      <div className="grid" style={{ gridTemplateColumns: "1.7fr 1fr", marginBottom: 18 }}>
        <div className="panel card" data-rise data-order={3}>
          <div className="card-head">
            <h3>{t("dashboard.equityCurve")}</h3>
            <Seg options={["1D", "7D", "30D", "90D", "1Y"]} defaultIndex={2} />
          </div>
          <svg viewBox="0 0 720 240" preserveAspectRatio="none" style={{ width: "100%", height: 230 }}>
            <defs>
              <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5EEAD4" stopOpacity=".26" />
                <stop offset="1" stopColor="#5EEAD4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g stroke="rgba(148,163,184,.09)" strokeWidth={1}>
              <line x1="0" y1="40" x2="720" y2="40" />
              <line x1="0" y1="100" x2="720" y2="100" />
              <line x1="0" y1="160" x2="720" y2="160" />
              <line x1="0" y1="220" x2="720" y2="220" />
            </g>
            <path
              d="M0,190 L60,180 L120,196 L180,150 L240,166 L300,120 L360,134 L420,86 L480,104 L540,60 L600,74 L660,40 L720,28 L720,240 L0,240 Z"
              fill="url(#eqFill)"
            />
            <path
              d="M0,190 L60,180 L120,196 L180,150 L240,166 L300,120 L360,134 L420,86 L480,104 L540,60 L600,74 L660,40 L720,28"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* AI 市场概要 */}
        <div className="panel card" data-rise data-order={3}>
          <div className="card-head">
            <h3>{t("dashboard.aiMarketSummary")}</h3>
            <Badge variant="dry">{data.aiSummary.updatedLabel}</Badge>
          </div>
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
          <Link className="btn btn-ghost btn-sm" to="/ai-research" style={{ width: "100%", marginTop: 14 }}>
            {t("dashboard.openAiRoom")}
            <ArrowRightIcon />
          </Link>
        </div>
      </div>

      {/* ---- 底部：机器人 + 信号 ---- */}
      <div className="grid" style={{ gridTemplateColumns: "1fr 1.3fr", marginBottom: 18 }}>
        <div className="panel card" data-rise data-order={4}>
          <div className="card-head">
            <h3>{t("dashboard.activeBots")}</h3>
            <Link className="ch-act" style={{ color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 5 }} to="/bots">
              {t("common.viewAll")}
              <ArrowRightIcon />
            </Link>
          </div>
          <div className="grid" style={{ gap: 10 }}>
            {data.bots.map((bot, index) => (
              <BotRow key={bot.id} bot={bot} index={index} />
            ))}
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
              {data.signals.map((signal) => (
                <SignalRow key={signal.id} signal={signal} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---- 当前持仓 ---- */}
      <div className="panel card" data-rise data-order={5}>
        <div className="card-head">
          <h3>{t("dashboard.openPositions")}</h3>
          <span className="tiny muted">{t("dashboard.positionsSummary")}</span>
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
            {data.positions.map((position, index) => (
              <tr className="row-hover" key={`${position.symbol}-${index}`}>
                <td className="sym">{position.symbol}</td>
                <td className={directionClass(position.direction)}>{position.direction}</td>
                <td className="mono">{position.entryPriceLabel}</td>
                <td className="mono">{position.markPriceLabel}</td>
                <td className="mono">{position.sizeLabel}</td>
                <td className="mono">{position.valueLabel}</td>
                <td className="mono pos">{position.pnlLabel}</td>
                <td className="tiny muted">{position.botName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 风险声明 footer */}
      <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={6}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        <p className="risk-note">
          {t("dashboard.riskNotePrefix")}
          <b style={{ color: "#93C5FD" }}>{t("dashboard.modeDry")}</b>
          {t("dashboard.riskNoteSuffix")}
        </p>
      </div>
    </>
  );
}

/** Dashboard 仪表盘：风控横幅、KPI、AI 概要、机器人、信号、持仓，数据取自 /dashboard/overview。 */
export function DashboardPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const { data, loading, error } = useApi<DashboardOverview>(() => getDashboardOverview(), []);

  return (
    <>
      <Topbar title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} right={<TopbarRight topbar={data?.topbar ?? null} />} />
      <div className="content pg-dashboard" ref={contentRef}>
        {loading && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}</div>}
        {data && !loading && <DashboardBody data={data} />}
      </div>
    </>
  );
}
