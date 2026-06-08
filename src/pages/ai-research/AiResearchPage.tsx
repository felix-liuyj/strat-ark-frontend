import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import { getReport, listReports, runMarketAnalysis } from "@/api/ai";
import type { AgentReport, AgentReportSummary, AgentReportType } from "@/types/ai";
import "@/pages/ai-research/ai-research.css";

/** 置信度环总弧长（半径 40 的圆周，对应原 data-len）。 */
const ARC_LEN = 251;

const TIMEFRAMES = ["15m", "1H", "4H", "1D"] as const;

/** 历史报告类型筛选项（值用于 listReports 的 reportType 参数，all 表示不传）。 */
type ReportTypeFilter = "all" | AgentReportType;
const TYPE_FILTERS: ReportTypeFilter[] = ["all", "market_analysis", "signal_review", "backtest_review"];
const TYPE_FILTER_KEY: Record<ReportTypeFilter, string> = {
  all: "aiResearch.filterAll",
  market_analysis: "aiResearch.filterMarket",
  signal_review: "aiResearch.filterSignal",
  backtest_review: "aiResearch.filterBacktest",
};

/** 八类 Agent 角色顺序与点色（与设计稿左→右一致；role 即后端枚举值）。 */
const ROLE_ORDER = ["market", "technical", "sentiment", "bull", "bear", "trader", "risk", "portfolio"];
const ROLE_DOT: Record<string, string> = {
  market: "var(--blue-soft)",
  technical: "var(--blue)",
  sentiment: "var(--brand)",
  bull: "var(--success)",
  bear: "var(--danger)",
  trader: "var(--brand)",
  risk: "var(--warn)",
  portfolio: "var(--blue-soft)",
};

/** 立场措辞 → 色调（bullish 绿 / bearish 红 / 其余中性黄）。立场文案由后端直给、原样展示。 */
function stanceStyle(stance: string): React.CSSProperties {
  const s = stance.toLowerCase();
  if (/(bull|long|trend up|allocate|confirm|trend-driven)/.test(s)) {
    return { color: "#86EFAC", background: "rgba(34,197,94,.12)" };
  }
  if (/(bear|short|caution|high|avoid|hold|mixed)/.test(s)) {
    return { color: "#FCA5A5", background: "rgba(239,68,68,.12)" };
  }
  return { color: "var(--warn)", background: "rgba(245,158,11,.12)" };
}

/** 综合信号 → 决策文案 i18n key（未知值回退原串）。 */
const SIGNAL_KEY: Record<string, string> = {
  long: "aiResearch.signal.long",
  short: "aiResearch.signal.short",
  watch: "aiResearch.signal.watch",
  avoid: "aiResearch.signal.avoid",
  approve: "aiResearch.signal.approve",
  review: "aiResearch.signal.review",
};
const SIGNAL_COLOR: Record<string, string> = {
  long: "var(--success)",
  approve: "var(--success)",
  watch: "var(--warn)",
  review: "var(--warn)",
  short: "var(--danger)",
  avoid: "var(--danger)",
};

const MARKET_KEY: Record<string, string> = {
  trend_up: "aiResearch.market.trend_up",
  trend_down: "aiResearch.market.trend_down",
  range: "aiResearch.market.range",
};
const RISK_KEY: Record<string, string> = {
  low: "aiResearch.risk.low",
  medium: "aiResearch.risk.medium",
  high: "aiResearch.risk.high",
};

/** 置信度 0..1 → 百分比整数。 */
const confPct = (confidence: number): number => Math.round(confidence * 100);

/** createdAt → 本地化日期时间；解析失败回退原串。 */
function dateTimeLabel(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt;
  return date.toLocaleString([], { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
}

/** 历史报告行的信心色（沿用设计稿：高=绿 / 中=品牌色 / 低=红）。 */
function histConfClass(confidence: number): string {
  if (confidence >= 0.6) return "pos";
  if (confidence >= 0.5) return "";
  return "neg";
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M5 3l14 9-14 9z" />
    </svg>
  );
}

/** 历史报告列表（左侧）：按 reportType 筛选，点击载入详情。 */
function HistoryList({
  reportType,
  activeId,
  onPick,
}: {
  reportType?: AgentReportType;
  activeId: number | null;
  onPick: (id: number) => void;
}) {
  const t = useT();
  const { data, loading, error } = useApi<AgentReportSummary[]>(() => listReports(reportType), [reportType]);
  const rows = data ?? [];

  if (loading) return <div className="hist-item"><div className="ht">{t("common.loading")}</div></div>;
  if (error) return <div className="hist-item"><div className="ht neg">{t("aiResearch.historyFailed")}</div></div>;
  if (rows.length === 0) return <div className="hist-item"><div className="hd">{t("aiResearch.historyEmpty")}</div></div>;

  return (
    <>
      {rows.map((r) => {
        const sig = r.signal ? t(SIGNAL_KEY[r.signal] ?? r.signal) : t(`aiResearch.type.${r.reportType}`);
        return (
          <div
            key={r.id}
            className="hist-item"
            role="button"
            onClick={() => onPick(r.id)}
            style={r.id === activeId ? { background: "rgba(148,163,184,.08)" } : undefined}
          >
            <div>
              <div className="ht">{r.symbol} · {r.timeframe}</div>
              <div className="hd">{dateTimeLabel(r.createdAt)} · {sig}</div>
            </div>
            <span className={`hc ${histConfClass(r.confidence)}`.trim()}>{confPct(r.confidence)}%</span>
          </div>
        );
      })}
    </>
  );
}

/** 单张 Agent 卡（八类之一）。name / stance 由后端直给、原样渲染；role 标题走 i18n。 */
function AgentCard({
  agent,
  order,
  analyzing,
  cardRef,
}: {
  agent: AgentReport["agents"][number];
  order: number;
  analyzing: boolean;
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  const t = useT();
  const roleTitle = t(`aiResearch.roleTitle.${agent.role}`);
  return (
    <div className={`agent-card ${analyzing ? "analyzing" : ""}`.trim()} data-rise data-order={order} ref={cardRef}>
      <div className="ac-head">
        <span className="ac-dot" style={{ background: ROLE_DOT[agent.role] ?? "var(--brand)" }} />
        <div>
          <div className="ac-name">{agent.name}</div>
          <div className="ac-role">{roleTitle}</div>
        </div>
        <span className="ac-stance" style={stanceStyle(agent.stance)}>{agent.stance}</span>
      </div>
      <div className="ac-body">{agent.summary}</div>
      {agent.points.length > 0 && !analyzing && (
        <ul style={{ listStyle: "none", padding: 0, margin: "9px 0 0", display: "flex", flexWrap: "wrap", gap: 6 }}>
          {agent.points.map((p, i) => (
            <li
              key={i}
              style={{
                fontSize: 11,
                color: "var(--text-mut)",
                padding: "2px 8px",
                borderRadius: 999,
                background: "rgba(148,163,184,.08)",
              }}
            >
              {p}
            </li>
          ))}
        </ul>
      )}
      {analyzing && (
        <div className="ac-loading">
          <span>{t("aiResearch.analyzing")}</span>
          <span className="bar">
            <i />
          </span>
        </div>
      )}
    </div>
  );
}

/** 结构化 JSON 输出区（与设计稿 .json-peek 配色一致，逐字段着色）。 */
function StructuredJson({ report }: { report: AgentReport }) {
  const t = useT();
  const numList = (xs: number[]) => `[${xs.join(", ")}]`;
  return (
    <div className="panel card" data-rise data-order={3} style={{ marginTop: 16 }}>
      <div className="card-head">
        <h3>{t("aiResearch.structuredOutput")}</h3>
        <span className="badge badge-run" style={{ height: 22 }}><span className="dot" />{t("aiResearch.auditable")}</span>
      </div>
      <pre className="json-peek">{`{
  `}<span className="jk">"symbol"</span>{`: `}<span className="js">{`"${report.symbol}"`}</span>{`,  `}<span className="jk">"timeframe"</span>{`: `}<span className="js">{`"${report.timeframe}"`}</span>{`,
  `}<span className="jk">"market_state"</span>{`: `}<span className="js">{`"${report.marketState ?? ""}"`}</span>{`,  `}<span className="jk">"signal"</span>{`: `}<span className="js">{`"${report.signal ?? ""}"`}</span>{`,
  `}<span className="jk">"confidence"</span>{`: `}<span className="jn">{report.confidence}</span>{`,  `}<span className="jk">"risk_level"</span>{`: `}<span className="js">{`"${report.riskLevel ?? ""}"`}</span>{`,
  `}<span className="jk">"entry_zone"</span>{`: `}<span className="jn">{numList(report.entryZone)}</span>{`,
  `}<span className="jk">"stop_loss"</span>{`: `}<span className="jn">{report.stopLoss ?? "null"}</span>{`,  `}<span className="jk">"take_profit"</span>{`: `}<span className="jn">{numList(report.takeProfit)}</span>{`,
  `}<span className="jk">"summary"</span>{`: `}<span className="js">{`"${report.summary}"`}</span>{`
}`}</pre>
    </div>
  );
}

/** 报告主体（中列 + 右列 Agent）。analyzing 集合控制 Agent 卡的分析态显隐。 */
function ReportView({
  report,
  analyzing,
  agentRefs,
  arcRef,
  decisionRef,
  error,
}: {
  report: AgentReport;
  analyzing: Set<number>;
  agentRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  arcRef: React.RefObject<SVGCircleElement>;
  decisionRef: React.RefObject<HTMLDivElement>;
  error: string | null;
}) {
  const t = useT();
  const pct = confPct(report.confidence);

  const decisionText = report.signal ? t(SIGNAL_KEY[report.signal] ?? report.signal) : t("aiResearch.recommendation");
  const decisionColor = (report.signal && SIGNAL_COLOR[report.signal]) || "var(--warn)";
  const marketLabel = report.marketState ? t(MARKET_KEY[report.marketState] ?? report.marketState) : t("aiResearch.marketTrendUp");
  const riskLabel = report.riskLevel ? t(RISK_KEY[report.riskLevel] ?? report.riskLevel) : t("aiResearch.riskMedium");

  const bull = report.bullScore;
  const bear = report.bearScore;
  const bullPct = bull != null && bear != null && bull + bear > 0 ? Math.round((bull / (bull + bear)) * 100) : null;

  // 八类 Agent 按固定角色顺序排列（后端通常已按序，这里兜底稳定排序）。
  const orderedAgents = useMemo(() => {
    return [...report.agents].sort((a, b) => {
      const ia = ROLE_ORDER.indexOf(a.role);
      const ib = ROLE_ORDER.indexOf(b.role);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [report.agents]);

  return (
    <>
      {/* ---------- CENTER: report ---------- */}
      <div>
        {error && (
          <div className="panel card neg" data-rise data-order={1} style={{ padding: 14, marginBottom: 16 }}>{error}</div>
        )}
        <div className="panel card" data-rise data-order={1}>
          <div className="rep-head">
            <div className="rh-main">
              <div className="rep-pair">
                <span className="mono">{report.symbol} · {report.timeframe}</span>
                <span className="badge badge-neutral" style={{ height: 22 }}>{marketLabel}</span>
              </div>
              <div className="rep-decision" ref={decisionRef} style={{ color: decisionColor }}>
                {decisionText}<small>{t("aiResearch.recommendation")}</small>
              </div>
              <div className="rep-tags">
                <span className="badge badge-warn"><span className="dot" />{riskLabel}</span>
                <span className="badge badge-dry"><span className="dot" />{t(`aiResearch.type.${report.reportType}`)}</span>
                <span className="badge badge-neutral">{t("aiResearch.generatedAt")} {dateTimeLabel(report.createdAt)}</span>
              </div>
            </div>
            <div className="rep-conf">
              <div className="rc-ring">
                <svg viewBox="0 0 96 96" width="96" height="96">
                  <circle cx="48" cy="48" r="40" stroke="rgba(148,163,184,.16)" strokeWidth="7" fill="none" />
                  <circle
                    ref={arcRef}
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="#5EEAD4"
                    strokeWidth="7"
                    fill="none"
                    strokeLinecap="round"
                    transform="rotate(-90 48 48)"
                    strokeDasharray={ARC_LEN}
                    strokeDashoffset={ARC_LEN * (1 - report.confidence)}
                  />
                </svg>
                <span className="rc-num">{pct}%</span>
              </div>
              <div className="rc-lab">{t("aiResearch.confidence")}</div>
            </div>
          </div>

          <div className="zones3">
            <div className="zone3">
              <div className="z-k">{t("aiResearch.entryZone")}</div>
              <div className="z-v" style={{ color: "var(--brand)" }}>
                {report.entryZone.length > 0 ? report.entryZone.join("–") : "—"}
              </div>
            </div>
            <div className="zone3">
              <div className="z-k">{t("aiResearch.stopLoss")}</div>
              <div className="z-v neg">{report.stopLoss ?? "—"}</div>
            </div>
            <div className="zone3">
              <div className="z-k">{t("aiResearch.takeProfit")}</div>
              <div className="z-v pos">{report.takeProfit.length > 0 ? report.takeProfit.join(" · ") : "—"}</div>
            </div>
          </div>

          <div className="rep-summary">
            <p>{report.summary}</p>
          </div>

          {/* bull vs bear（仅当后端给出多空分值时展示） */}
          {bullPct != null && (
            <>
              <div className="bb-meter" data-rise data-order={2}>
                <i className="bull meter-bull" style={{ width: `${bullPct}%` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px", color: "var(--text-mut)", marginTop: "-12px" }}>
                <span>{t("aiResearch.bull")} {bull}%</span>
                <span>{t("aiResearch.bear")} {bear}%</span>
              </div>
            </>
          )}
        </div>

        <StructuredJson report={report} />
      </div>

      {/* ---------- RIGHT: agents ---------- */}
      <div className="agents-col">
        {orderedAgents.map((agent, i) => (
          <AgentCard
            key={`${agent.role}-${i}`}
            agent={agent}
            order={i + 1}
            analyzing={analyzing.has(i)}
            cardRef={(el) => {
              agentRefs.current[i] = el;
            }}
          />
        ))}
      </div>
    </>
  );
}

export function AiResearchPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  const [symbol, setSymbol] = useState<string>("BTC/USDT");
  const [timeframe, setTimeframe] = useState<string>("1H");
  const [typeFilter, setTypeFilter] = useState<ReportTypeFilter>("all");

  const [report, setReport] = useState<AgentReport | null>(null);
  const [running, setRunning] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  // 正在分析的 Agent 索引集合（控制 .analyzing 与 loading 行的显隐）。
  const [analyzing, setAnalyzing] = useState<Set<number>>(new Set());

  const agentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const arcRef = useRef<SVGCircleElement>(null);
  const decisionRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const fallbackRef = useRef<number | null>(null);

  const reportType = typeFilter === "all" ? undefined : typeFilter;

  /** 复刻原 runAnalysis 的揭示动画：逐个 Agent 进入分析态再揭示，结尾重绘信心环与决策回弹。 */
  const playReveal = (agentCount: number, confidence: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    tlRef.current?.kill();
    if (fallbackRef.current) window.clearTimeout(fallbackRef.current);
    // 重置 ref 槽位，避免上一份更长报告残留的已卸载节点被误查。
    agentRefs.current.length = agentCount;
    if (reduce || agentCount === 0) {
      setAnalyzing(new Set());
      return;
    }

    const finish = () => {
      if (fallbackRef.current) window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
      setAnalyzing(new Set());
    };

    const tl = gsap.timeline({ onComplete: finish });
    for (let i = 0; i < agentCount; i += 1) {
      const idx = i;
      tl.add(() => {
        setAnalyzing((prev) => new Set(prev).add(idx));
        const card = agentRefs.current[idx];
        const body = card?.querySelector<HTMLElement>(".ac-body");
        const stance = card?.querySelector<HTMLElement>(".ac-stance");
        if (body && stance) gsap.set([body, stance], { opacity: 0 });
      }, idx * 0.18).add(() => {
        setAnalyzing((prev) => {
          const next = new Set(prev);
          next.delete(idx);
          return next;
        });
        const card = agentRefs.current[idx];
        const body = card?.querySelector<HTMLElement>(".ac-body");
        const stance = card?.querySelector<HTMLElement>(".ac-stance");
        if (body && stance) gsap.fromTo([stance, body], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05 });
      }, idx * 0.18 + 0.4);
    }
    // 结尾重绘信心环弧线 + 决策回弹。
    tl.add(() => {
      const arc = arcRef.current;
      if (arc) {
        gsap.fromTo(arc, { strokeDashoffset: ARC_LEN }, { strokeDashoffset: ARC_LEN * (1 - confidence), duration: 0.9, ease: "power2.out" });
      }
      if (decisionRef.current) {
        gsap.fromTo(decisionRef.current, { scale: 0.94, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.5)" });
      }
    }, agentCount * 0.18 + 0.3);
    tlRef.current = tl;
    fallbackRef.current = window.setTimeout(finish, agentCount * 180 + 2200);
  };

  /** 运行市场分析：表单 symbol + timeframe → runMarketAnalysis → 渲染并播放揭示动画。 */
  const runAnalysis = async () => {
    if (running) return;
    const sym = symbol.trim();
    if (!sym) return;
    setRunning(true);
    setError(null);
    try {
      const result = await runMarketAnalysis({ symbol: sym, timeframe });
      setReport(result);
      setActiveId(result.id);
      playReveal(result.agents.length, result.confidence);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("aiResearch.runFailed"));
    } finally {
      setRunning(false);
    }
  };

  /** 载入历史报告详情：getReport(id) → 渲染并播放揭示动画。 */
  const loadReport = async (id: number) => {
    setActiveId(id);
    setLoadingDetail(true);
    setError(null);
    try {
      const result = await getReport(id);
      setReport(result);
      playReveal(result.agents.length, result.confidence);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("aiResearch.runFailed"));
    } finally {
      setLoadingDetail(false);
    }
  };

  // 卸载时清理动画定时器，避免后台标签页 ticker 冻结后残留。
  useEffect(() => {
    return () => {
      if (fallbackRef.current) window.clearTimeout(fallbackRef.current);
      tlRef.current?.kill();
    };
  }, []);

  const busy = running || loadingDetail;

  return (
    <>
      <Topbar
        title={t("aiResearch.title")}
        subtitle={t("aiResearch.subtitle")}
        right={
          <>
            <span className="mode-pill mode-dry">
              <span className="dot" />
              <span>{t("aiResearch.modeDry")}</span>
            </span>
            <button className="icon-btn" aria-label={t("a11y.notifications")}>
              <span className="ping" />
              <BellIcon />
            </button>
          </>
        }
      />
      <div className="content pg-ai-research" ref={contentRef}>
        <div className="air-layout">
          {/* ---------- LEFT: controls ---------- */}
          <div className="air-controls">
            <div className="ctrl-blk">
              <label>{t("aiResearch.symbol")}</label>
              <input
                value={symbol}
                placeholder={t("aiResearch.symbolPlaceholder")}
                onChange={(e) => setSymbol(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-md)",
                  background: "rgba(148,163,184,.04)",
                  color: "var(--text)",
                  fontWeight: 700,
                  fontSize: 15,
                  fontFamily: "var(--font-mono)",
                }}
              />
            </div>
            <div className="ctrl-blk">
              <label>{t("aiResearch.timeframe")}</label>
              <div className="tf-seg">
                {TIMEFRAMES.map((tf) => (
                  <button key={tf} className={timeframe === tf ? "on" : ""} onClick={() => setTimeframe(tf)}>
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-primary run-btn" disabled={busy} onClick={runAnalysis}>
              <PlayIcon />
              {running ? t("aiResearch.running") : t("aiResearch.runAnalysis")}
            </button>
            <div className="ctrl-blk" style={{ marginTop: 24 }}>
              <label>{t("aiResearch.history")}</label>
              <div className="atype" style={{ marginBottom: 10 }}>
                {TYPE_FILTERS.map((f) => (
                  <label key={f} className={typeFilter === f ? "sel" : ""}>
                    <input type="radio" name="reportType" checked={typeFilter === f} onChange={() => setTypeFilter(f)} />
                    {t(TYPE_FILTER_KEY[f])}
                  </label>
                ))}
              </div>
              <HistoryList reportType={reportType} activeId={activeId} onPick={loadReport} />
            </div>
          </div>

          {/* ---------- CENTER + RIGHT ---------- */}
          {busy && !report ? (
            <div className="panel card" data-rise data-order={1} style={{ padding: 24 }}>{t("common.loading")}</div>
          ) : error && !report ? (
            <div className="panel card neg" data-rise data-order={1} style={{ padding: 24 }}>{error}</div>
          ) : report ? (
            <ReportView
              report={report}
              analyzing={analyzing}
              agentRefs={agentRefs}
              arcRef={arcRef}
              decisionRef={decisionRef}
              error={error}
            />
          ) : (
            <div className="panel card" data-rise data-order={1} style={{ padding: 24, color: "var(--text-mut)" }}>
              {t("aiResearch.empty")}
            </div>
          )}
        </div>

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={7}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("aiResearch.riskNotePre")}<b style={{ color: "var(--text)" }}>{t("aiResearch.riskNoteBold")}</b>
            {t("aiResearch.riskNoteSuf")}
          </p>
        </div>
      </div>
    </>
  );
}
