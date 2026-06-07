import { useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { CountUp } from "@/components/CountUp";
import { Seg } from "@/components/Seg";
import "@/pages/dashboard/dashboard.css";

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

/** 顶栏右侧：总权益 / 今日盈亏 / 模拟盘标识 / 通知铃。 */
function TopbarRight() {
  const t = useT();
  return (
    <>
      <div className="tb-stat">
        <span className="k">{t("dashboard.totalEquity")}</span>
        <span className="v">$248,512</span>
      </div>
      <div className="tb-stat">
        <span className="k">{t("dashboard.todayPnl")}</span>
        <span className="v pos">+2.84%</span>
      </div>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        {t("dashboard.modeDry")}
      </span>
      <Link className="icon-btn" aria-label={t("a11y.notifications")} to="/notifications">
        <span className="ping" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
      </Link>
    </>
  );
}

type BotIconKind = "trend" | "mean" | "breakout";
type BotStatus = "running" | "dry" | "stopped";
type Direction = "long" | "short" | "neutral";
type SignalStatus = "pending" | "approved" | "rejected" | "expired";

interface DashboardBot {
  icon: BotIconKind;
  name: string;
  sub: string;
  status: BotStatus;
  pnl: string;
  pnlClass: "pos" | "muted";
  positionsKey: string;
  dim?: boolean;
  iconStyle?: CSSProperties;
}

interface DashboardSignal {
  time: string;
  pair: string;
  side: Direction;
  source: string;
  confidence: string;
  riskKey: string;
  riskVariant: BadgeVariant;
  status: SignalStatus;
  statusVariant: BadgeVariant;
}

interface PositionRow {
  pair: string;
  side: Direction;
  entry: string;
  mark: string;
  size: string;
  value: string;
  pnl: string;
  bot: string;
}

const BOT_STATUS_KEY: Record<BotStatus, string> = {
  running: "status.running",
  dry: "dashboard.modeDry",
  stopped: "status.stopped",
};

const DIRECTION_KEY: Record<Direction, string> = {
  long: "signals.side.long",
  short: "signals.side.short",
  neutral: "signals.side.neutral",
};

const SIGNAL_STATUS_KEY: Record<SignalStatus, string> = {
  pending: "status.pending",
  approved: "status.approved",
  rejected: "status.rejected",
  expired: "status.expired",
};

const DASHBOARD_BOTS: DashboardBot[] = [
  {
    icon: "trend",
    name: "BTC Trend Bot",
    sub: "TrendV1 · Binance · 15m",
    status: "running",
    pnl: "+2.3%",
    pnlClass: "pos",
    positionsKey: "dashboard.positions2",
  },
  {
    icon: "mean",
    name: "ETH Mean Rev",
    sub: "RSI-BB · Binance · 5m",
    status: "dry",
    pnl: "+0.8%",
    pnlClass: "pos",
    positionsKey: "dashboard.positions1",
    iconStyle: { background: "rgba(94,234,212,.12)", color: "var(--brand)" },
  },
  {
    icon: "breakout",
    name: "SOL Breakout",
    sub: "Donchian · Bybit · 1h",
    status: "stopped",
    pnl: "-",
    pnlClass: "muted",
    positionsKey: "dashboard.positions0",
    dim: true,
    iconStyle: { background: "rgba(148,163,184,.1)", color: "var(--text-dim)" },
  },
];

const SIGNAL_ROWS: DashboardSignal[] = [
  { time: "10:30", pair: "BTC/USDT", side: "long", source: "AI + Strategy", confidence: "72%", riskKey: "strategy.riskMed", riskVariant: "warn", status: "pending", statusVariant: "dry" },
  { time: "10:12", pair: "ETH/USDT", side: "long", source: "Strategy", confidence: "64%", riskKey: "strategy.riskLow", riskVariant: "run", status: "approved", statusVariant: "run" },
  { time: "09:48", pair: "SOL/USDT", side: "short", source: "AI", confidence: "58%", riskKey: "strategy.riskHigh", riskVariant: "live", status: "rejected", statusVariant: "neutral" },
  { time: "09:30", pair: "BNB/USDT", side: "neutral", source: "Webhook", confidence: "51%", riskKey: "strategy.riskMed", riskVariant: "warn", status: "expired", statusVariant: "neutral" },
];

const POSITION_ROWS: PositionRow[] = [
  { pair: "BTC/USDT", side: "long", entry: "67,420", mark: "68,610", size: "0.32", value: "$21,955", pnl: "+$380 (+1.8%)", bot: "BTC Trend Bot" },
  { pair: "ETH/USDT", side: "long", entry: "3,448", mark: "3,512", size: "3.1", value: "$10,887", pnl: "+$198 (+1.9%)", bot: "ETH Mean Rev" },
  { pair: "BTC/USDT", side: "long", entry: "68,050", mark: "68,610", size: "0.13", value: "$8,919", pnl: "+$73 (+0.8%)", bot: "BTC Trend Bot" },
];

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

function MetricIcon({ kind }: { kind: "wallet" | "exposure" | "up" | "down" }) {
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

/** Dashboard 仪表盘：风控横幅、KPI 指标卡、权益曲线、AI 概要、机器人、信号、持仓与风险声明。 */
export function DashboardPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  return (
    <>
      <Topbar title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} right={<TopbarRight />} />
      <div className="content pg-dashboard" ref={contentRef}>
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
                {t("dashboard.systemNormal")}{" "}
                <span className="badge badge-run" style={{ marginLeft: 8 }}>
                  <span className="dot" />
                  {t("dashboard.systemHealthy")}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 30 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("dashboard.dailyLossLimit")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                1.2% <span className="muted">/ 3%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("dashboard.maxDrawdownLimit")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                6.2% <span className="muted">/ 10%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("dashboard.singleExposure")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                4.1% <span className="muted">/ 5%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("dashboard.losingStreak")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                1 <span className="muted">/ 3</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---- KPI 指标 ---- */}
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-brand">
                <MetricIcon kind="wallet" />
              </span>
              {t("dashboard.totalEquity")}
            </div>
            <div className="m-v">
              $<CountUp value={248512} comma />
            </div>
            <div className="m-d">
              <span className="pos">+$6,860</span> {t("dashboard.today")}
            </div>
            <svg className="spark" viewBox="0 0 200 30" preserveAspectRatio="none">
              <path
                d="M0,24 L25,22 L50,25 L75,18 L100,20 L125,12 L150,15 L175,7 L200,5"
                fill="none"
                stroke="#5EEAD4"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-green">
                <MetricIcon kind="up" />
              </span>
              {t("dashboard.todayPnl")}
            </div>
            <div className="m-v pos">
              +<CountUp value={2.84} dec={2} />%
            </div>
            <div className="m-d">
              <span className="pos">+$6,860</span> · {t("dashboard.tradesCount")}
            </div>
            <svg className="spark" viewBox="0 0 200 30" preserveAspectRatio="none">
              <path
                d="M0,18 L25,20 L50,14 L75,22 L100,12 L125,16 L150,8 L175,11 L200,6"
                fill="none"
                stroke="#22C55E"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-blue">
                <MetricIcon kind="exposure" />
              </span>
              {t("dashboard.pnl7d")}
            </div>
            <div className="m-v pos">
              +<CountUp value={11.6} dec={1} />%
            </div>
            <div className="m-d">
              <span className="pos">+$25,840</span> {t("dashboard.thisWeek")}
            </div>
            <svg className="spark" viewBox="0 0 200 30" preserveAspectRatio="none">
              <path
                d="M0,26 L25,22 L50,24 L75,16 L100,18 L125,12 L150,14 L175,8 L200,4"
                fill="none"
                stroke="#60A5FA"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-amber">
                <MetricIcon kind="down" />
              </span>
              {t("dashboard.maxDrawdown")}
            </div>
            <div className="m-v">
              -<CountUp value={6.2} dec={1} />%
            </div>
            <div className="m-d">{t("dashboard.drawdownPeak")}</div>
            <svg className="spark" viewBox="0 0 200 30" preserveAspectRatio="none">
              <path
                d="M0,6 L25,10 L50,8 L75,16 L100,12 L125,20 L150,14 L175,10 L200,12"
                fill="none"
                stroke="#F59E0B"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* ---- 主网格：权益曲线 + AI 概要 ---- */}
        <div className="grid" style={{ gridTemplateColumns: "1.7fr 1fr", marginBottom: 18 }}>
          {/* 权益与回撤 */}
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
            <div className="divider" style={{ margin: "10px 0 14px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 12.5, color: "var(--text-dim)", fontWeight: 600 }}>{t("dashboard.drawdown")}</span>
              <span className="mono tiny" style={{ color: "var(--warn)" }}>
                {t("dashboard.peakDrawdown")} -9.1%
              </span>
            </div>
            <svg viewBox="0 0 720 70" preserveAspectRatio="none" style={{ width: "100%", height: 64 }}>
              <defs>
                <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#F59E0B" stopOpacity="0" />
                  <stop offset="1" stopColor="#F59E0B" stopOpacity=".22" />
                </linearGradient>
              </defs>
              <path
                d="M0,4 L80,10 L160,6 L240,28 L320,16 L400,44 L480,22 L560,12 L640,30 L720,8 L720,0 L0,0 Z"
                fill="url(#ddFill)"
              />
              <path
                d="M0,4 L80,10 L160,6 L240,28 L320,16 L400,44 L480,22 L560,12 L640,30 L720,8"
                fill="none"
                stroke="#F59E0B"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* AI 市场概要 */}
          <div className="panel card" data-rise data-order={3}>
            <div className="card-head">
              <h3>{t("dashboard.aiMarketSummary")}</h3>
              <Badge variant="dry">{t("dashboard.aiUpdated")}</Badge>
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
                    strokeDashoffset={157 * (1 - 0.68)}
                  />
                </svg>
                <span className="mono" style={{ position: "absolute", fontSize: 13, fontWeight: 700 }}>
                  68%
                </span>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--text-mut)" }}>{t("dashboard.overallBias")}</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: "var(--brand)" }}>
                  {t("dashboard.trendUp")}
                </div>
                <div className="tiny muted">{t("dashboard.btcLed")}</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: "var(--text-dim)", lineHeight: 1.65, margin: "14px 0" }}>
              {t("dashboard.aiSummaryBody")}
            </p>
            <div className="kv">
              <span className="k">BTC/USDT</span>
              <span className="v" style={{ color: "var(--brand)" }}>
                {t("status.watch")} · 72%
              </span>
            </div>
            <div className="kv">
              <span className="k">ETH/USDT</span>
              <span className="v pos">{t(DIRECTION_KEY.long)} · 64%</span>
            </div>
            <div className="kv">
              <span className="k">SOL/USDT</span>
              <span className="v" style={{ color: "var(--warn)" }}>
                {t(DIRECTION_KEY.neutral)} · 51%
              </span>
            </div>
            <Link className="btn btn-ghost btn-sm" to="/ai-research" style={{ width: "100%", marginTop: 14 }}>
              {t("dashboard.openAiRoom")}
              <ArrowRightIcon />
            </Link>
          </div>
        </div>

        {/* ---- 底部：机器人 + 信号 + 持仓 ---- */}
        <div className="grid" style={{ gridTemplateColumns: "1fr 1.3fr", marginBottom: 18 }}>
          {/* 活跃机器人 */}
          <div className="panel card" data-rise data-order={4}>
            <div className="card-head">
              <h3>{t("dashboard.activeBots")}</h3>
              <Link className="ch-act" style={{ color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 5 }} to="/bots">
                {t("common.viewAll")}
                <ArrowRightIcon />
              </Link>
            </div>
            <div className="grid" style={{ gap: 10 }}>
              {DASHBOARD_BOTS.map((bot) => (
                <div className="bot-row" key={bot.name} style={bot.dim ? { opacity: 0.7 } : undefined}>
                  <div className="bot-ico" style={bot.iconStyle}>
                    <BotIcon kind={bot.icon} />
                  </div>
                  <div className="bot-meta">
                    <div className="bn">{bot.name}</div>
                    <div className="bs">{bot.sub}</div>
                  </div>
                  <span style={{ marginLeft: "auto" }}>
                    <Badge
                      variant={bot.status === "running" ? "run" : bot.status === "dry" ? "dry" : "neutral"}
                      height={22}
                    >
                      {t(BOT_STATUS_KEY[bot.status])}
                    </Badge>
                  </span>
                  <div className="bot-num" style={{ marginLeft: 14 }}>
                    <div className={`bp ${bot.pnlClass}`}>{bot.pnl}</div>
                    <div className="tiny muted">{t(bot.positionsKey)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 最新信号 */}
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
                {SIGNAL_ROWS.map((row) => (
                  <tr className="row-hover" key={`${row.time}-${row.pair}`}>
                    <td className="mono">{row.time}</td>
                    <td className="sym">{row.pair}</td>
                    <td className={row.side === "long" ? "pos" : row.side === "short" ? "neg" : "muted"}>
                      {t(DIRECTION_KEY[row.side])}
                    </td>
                    <td>{row.source}</td>
                    <td className="mono">{row.confidence}</td>
                    <td>
                      <Badge variant={row.riskVariant} height={22}>
                        {t(row.riskKey)}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={row.statusVariant} height={22}>
                        {t(SIGNAL_STATUS_KEY[row.status])}
                      </Badge>
                    </td>
                  </tr>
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
              {POSITION_ROWS.map((row) => (
                <tr className="row-hover" key={`${row.pair}-${row.entry}`}>
                  <td className="sym">{row.pair}</td>
                  <td className={row.side === "long" ? "pos" : row.side === "short" ? "neg" : "muted"}>
                    {t(DIRECTION_KEY[row.side])}
                  </td>
                  <td className="mono">{row.entry}</td>
                  <td className="mono">{row.mark}</td>
                  <td className="mono">{row.size}</td>
                  <td className="mono">{row.value}</td>
                  <td className="mono pos">{row.pnl}</td>
                  <td className="tiny muted">{row.bot}</td>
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
            {t("dashboard.riskNotePrefix")}<b style={{ color: "#93C5FD" }}>{t("dashboard.modeDry")}</b>
            {t("dashboard.riskNoteSuffix")}
          </p>
        </div>
      </div>
    </>
  );
}
