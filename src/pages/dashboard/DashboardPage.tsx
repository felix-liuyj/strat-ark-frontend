import { useRef } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Badge } from "@/components/Badge";
import { CountUp } from "@/components/CountUp";
import { Seg } from "@/components/Seg";
import "@/pages/dashboard/dashboard.css";

/** 顶栏右侧：总权益 / 今日盈亏 / 模拟盘标识 / 通知铃。 */
function TopbarRight() {
  const t = useT();
  return (
    <>
      <div className="tb-stat">
        <span className="k">Total Equity</span>
        <span className="v">$248,512</span>
      </div>
      <div className="tb-stat">
        <span className="k">Today PnL</span>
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

/** Dashboard 仪表盘：风控横幅 → KPI 指标卡 → 权益曲线/AI 概要 → 机器人/信号/持仓 → 风险声明。 */
export function DashboardPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  return (
    <>
      <Topbar title="Dashboard" subtitle={t("dashboard.subtitle")} right={<TopbarRight />} />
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
                  All systems healthy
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
              <span className="ic ico-brand">$</span>{t("dashboard.totalEquity")}
            </div>
            <div className="m-v">
              $<CountUp value={248512} comma />
            </div>
            <div className="m-d">
              <span className="pos">▲ +$6,860</span> {t("dashboard.today")}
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
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                  <path d="M3 17l5-6 4 4 7-9" />
                </svg>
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
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 8v8M8 12h8" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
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
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M3 7l5 6 4-4 9 9" />
                  <path d="M21 18v-5h-5" />
                </svg>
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
              <h3>AI Market Summary</h3>
              <Badge variant="dry">Updated 10:25</Badge>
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
                  Trend Up ↑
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
                Watch · 72%
              </span>
            </div>
            <div className="kv">
              <span className="k">ETH/USDT</span>
              <span className="v pos">Long · 64%</span>
            </div>
            <div className="kv">
              <span className="k">SOL/USDT</span>
              <span className="v" style={{ color: "var(--warn)" }}>
                Neutral · 51%
              </span>
            </div>
            <Link className="btn btn-ghost btn-sm" to="/ai-research" style={{ width: "100%", marginTop: 14 }}>
              {t("dashboard.openAiRoom")}
            </Link>
          </div>
        </div>

        {/* ---- 底部：机器人 + 信号 + 持仓 ---- */}
        <div className="grid" style={{ gridTemplateColumns: "1fr 1.3fr", marginBottom: 18 }}>
          {/* 活跃机器人 */}
          <div className="panel card" data-rise data-order={4}>
            <div className="card-head">
              <h3>{t("dashboard.activeBots")}</h3>
              <Link className="ch-act" style={{ color: "var(--brand)" }} to="/bots">
                {t("common.viewAll")}
              </Link>
            </div>
            <div className="grid" style={{ gap: 10 }}>
              <div className="bot-row">
                <div className="bot-ico">₿</div>
                <div className="bot-meta">
                  <div className="bn">BTC Trend Bot</div>
                  <div className="bs">TrendV1 · Binance · 15m</div>
                </div>
                <span className="badge badge-run" style={{ marginLeft: "auto" }}>
                  <span className="dot" />
                  Running
                </span>
                <div className="bot-num" style={{ marginLeft: 14 }}>
                  <div className="bp pos">+2.3%</div>
                  <div className="tiny muted">{t("dashboard.positions2")}</div>
                </div>
              </div>
              <div className="bot-row">
                <div className="bot-ico" style={{ background: "rgba(94,234,212,.12)", color: "var(--brand)" }}>
                  Ξ
                </div>
                <div className="bot-meta">
                  <div className="bn">ETH Mean Rev</div>
                  <div className="bs">RSI-BB · Binance · 5m</div>
                </div>
                <span className="badge badge-dry" style={{ marginLeft: "auto" }}>
                  <span className="dot" />
                  Dry-run
                </span>
                <div className="bot-num" style={{ marginLeft: 14 }}>
                  <div className="bp pos">+0.8%</div>
                  <div className="tiny muted">{t("dashboard.positions1")}</div>
                </div>
              </div>
              <div className="bot-row" style={{ opacity: 0.7 }}>
                <div className="bot-ico" style={{ background: "rgba(148,163,184,.1)", color: "var(--text-dim)" }}>
                  ◎
                </div>
                <div className="bot-meta">
                  <div className="bn">SOL Breakout</div>
                  <div className="bs">Donchian · Bybit · 1h</div>
                </div>
                <span className="badge badge-neutral" style={{ marginLeft: "auto" }}>
                  <span className="dot" style={{ background: "var(--text-mut)" }} />
                  Stopped
                </span>
                <div className="bot-num" style={{ marginLeft: 14 }}>
                  <div className="bp muted">—</div>
                  <div className="tiny muted">{t("dashboard.positions0")}</div>
                </div>
              </div>
            </div>
          </div>

          {/* 最新信号 */}
          <div className="panel card" data-rise data-order={4}>
            <div className="card-head">
              <h3>{t("dashboard.latestSignals")}</h3>
              <Link className="ch-act" style={{ color: "var(--brand)" }} to="/signals">
                Signal Center →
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
                <tr className="row-hover">
                  <td className="mono">10:30</td>
                  <td className="sym">BTC/USDT</td>
                  <td className="pos">Long</td>
                  <td>AI + Strategy</td>
                  <td className="mono">72%</td>
                  <td>
                    <span className="badge badge-warn" style={{ height: 22 }}>
                      <span className="dot" />
                      Med
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-dry" style={{ height: 22 }}>
                      Pending
                    </span>
                  </td>
                </tr>
                <tr className="row-hover">
                  <td className="mono">10:12</td>
                  <td className="sym">ETH/USDT</td>
                  <td className="pos">Long</td>
                  <td>Strategy</td>
                  <td className="mono">64%</td>
                  <td>
                    <span className="badge badge-run" style={{ height: 22 }}>
                      <span className="dot" />
                      Low
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-run" style={{ height: 22 }}>
                      <span className="dot" />
                      Approved
                    </span>
                  </td>
                </tr>
                <tr className="row-hover">
                  <td className="mono">09:48</td>
                  <td className="sym">SOL/USDT</td>
                  <td className="neg">Short</td>
                  <td>AI</td>
                  <td className="mono">58%</td>
                  <td>
                    <span className="badge badge-live" style={{ height: 22 }}>
                      <span className="dot" />
                      High
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-neutral" style={{ height: 22 }}>
                      Rejected
                    </span>
                  </td>
                </tr>
                <tr className="row-hover">
                  <td className="mono">09:30</td>
                  <td className="sym">BNB/USDT</td>
                  <td style={{ color: "var(--text-dim)" }}>Neutral</td>
                  <td>Webhook</td>
                  <td className="mono">51%</td>
                  <td>
                    <span className="badge badge-warn" style={{ height: 22 }}>
                      <span className="dot" />
                      Med
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-neutral" style={{ height: 22 }}>
                      Expired
                    </span>
                  </td>
                </tr>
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
                <th>Bot</th>
              </tr>
            </thead>
            <tbody>
              <tr className="row-hover">
                <td className="sym">BTC/USDT</td>
                <td className="pos">Long</td>
                <td className="mono">67,420</td>
                <td className="mono">68,610</td>
                <td className="mono">0.32</td>
                <td className="mono">$21,955</td>
                <td className="mono pos">+$380 (+1.8%)</td>
                <td className="tiny muted">BTC Trend Bot</td>
              </tr>
              <tr className="row-hover">
                <td className="sym">ETH/USDT</td>
                <td className="pos">Long</td>
                <td className="mono">3,448</td>
                <td className="mono">3,512</td>
                <td className="mono">3.1</td>
                <td className="mono">$10,887</td>
                <td className="mono pos">+$198 (+1.9%)</td>
                <td className="tiny muted">ETH Mean Rev</td>
              </tr>
              <tr className="row-hover">
                <td className="sym">BTC/USDT</td>
                <td className="pos">Long</td>
                <td className="mono">68,050</td>
                <td className="mono">68,610</td>
                <td className="mono">0.13</td>
                <td className="mono">$8,919</td>
                <td className="mono pos">+$73 (+0.8%)</td>
                <td className="tiny muted">BTC Trend Bot</td>
              </tr>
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
