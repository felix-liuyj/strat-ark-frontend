import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import "@/pages/ai-research/ai-research.css";

/** 翻译函数类型（用于 Agent 卡片正文按渲染时语言出文；入参为 i18n key）。 */
type TFn = (key: string) => string;

/** 置信度环弧长与百分比（对应原 data-arc / data-len / data-pct）。 */
const ARC_LEN = 251;
const ARC_PCT = 0.72;

const TIMEFRAMES = ["15m", "1H", "4H", "1D"] as const;
/** 分析类型 radio 选项（值为 i18n key，渲染处过 t）。 */
const ATYPES = ["aiResearch.atype.full", "aiResearch.atype.technical", "aiResearch.atype.sentiment", "aiResearch.atype.risk"] as const;
type StanceToken = "neutral" | "mildBull" | "long" | "caution" | "medium" | "position30";

interface AgentDef {
  dot: string;
  nameKey: string;
  role: string;
  stanceClass: string;
  stanceStyle: React.CSSProperties;
  stance: StanceToken;
  /** 正文按渲染时语言出文（含内联 <b> 分片）。 */
  body: (t: TFn) => React.ReactNode;
}

const STANCE_LABELS: Record<StanceToken, string> = {
  neutral: "signals.side.neutral",
  mildBull: "aiResearch.stance.mildBull",
  long: "signals.side.long",
  caution: "aiResearch.stance.caution",
  medium: "aiResearch.stance.medium",
  position30: "aiResearch.stance.position30",
};

function BtcIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M10 7v10M13.8 7.5c1.5.2 2.4.9 2.4 2s-.9 1.8-2.3 2M10 11.5h4.3c1.6 0 2.6.8 2.6 2.2 0 1.5-1 2.3-2.8 2.3H10M8.4 7h5M8.4 17h5" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** 右侧 6 个 Agent 卡片数据（与设计稿文案/顺序完全一致）。 */
const AGENTS: AgentDef[] = [
  {
    dot: "var(--blue)",
    nameKey: "aiResearch.agentName.technical",
    role: "aiResearch.role.technical",
    stanceClass: "",
    stanceStyle: { color: "var(--warn)", background: "rgba(245,158,11,.12)" },
    stance: "neutral",
    body: (t) => (
      <>
        {t("aiResearch.agent.tech.pre")}<b>{t("aiResearch.agent.tech.bold")}</b>{t("aiResearch.agent.tech.suf")}
      </>
    ),
  },
  {
    dot: "var(--brand)",
    nameKey: "aiResearch.agentName.sentiment",
    role: "aiResearch.role.sentiment",
    stanceClass: "pos",
    stanceStyle: { background: "rgba(34,197,94,.12)" },
    stance: "mildBull",
    body: (t) => (
      <>
        {t("aiResearch.agent.senti.pre")}<b>{t("aiResearch.agent.senti.bold")}</b>{t("aiResearch.agent.senti.suf")}
      </>
    ),
  },
  {
    dot: "var(--success)",
    nameKey: "aiResearch.agentName.bull",
    role: "aiResearch.role.bull",
    stanceClass: "pos",
    stanceStyle: { background: "rgba(34,197,94,.12)" },
    stance: "long",
    body: (t) => (
      <>
        {t("aiResearch.agent.bull.pre")}<b>{t("aiResearch.agent.bull.bold")}</b>{t("aiResearch.agent.bull.suf")}
      </>
    ),
  },
  {
    dot: "var(--danger)",
    nameKey: "aiResearch.agentName.bear",
    role: "aiResearch.role.bear",
    stanceClass: "neg",
    stanceStyle: { background: "rgba(239,68,68,.12)" },
    stance: "caution",
    body: (t) => (
      <>
        {t("aiResearch.agent.bear.pre")}<b>{t("aiResearch.agent.bear.bold")}</b>{t("aiResearch.agent.bear.suf")}
      </>
    ),
  },
  {
    dot: "var(--warn)",
    nameKey: "aiResearch.agentName.risk",
    role: "aiResearch.role.risk",
    stanceClass: "",
    stanceStyle: { color: "var(--warn)", background: "rgba(245,158,11,.12)" },
    stance: "medium",
    body: (t) => (
      <>
        {t("aiResearch.agent.risk.pre")}<b>{t("aiResearch.agent.risk.bold")}</b>{t("aiResearch.agent.risk.suf")}
      </>
    ),
  },
  {
    dot: "var(--blue-soft)",
    nameKey: "aiResearch.agentName.portfolio",
    role: "aiResearch.role.portfolio",
    stanceClass: "",
    stanceStyle: { color: "#93C5FD", background: "rgba(59,130,246,.12)" },
    stance: "position30",
    body: (t) => (
      <>
        {t("aiResearch.agent.pm.pre")}<b>{t("aiResearch.agent.pm.bold")}</b>{t("aiResearch.agent.pm.suf")}
      </>
    ),
  },
];

export function AiResearchPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  const [timeframe, setTimeframe] = useState<string>("1H");
  const [atype, setAtype] = useState<string>("aiResearch.atype.full");
  const [running, setRunning] = useState(false);
  // 正在分析的 Agent 索引集合（控制 .analyzing 与 loading 行的显隐）。
  const [analyzing, setAnalyzing] = useState<Set<number>>(new Set());

  const agentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const arcRef = useRef<SVGCircleElement>(null);
  const decisionRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const fallbackRef = useRef<number | null>(null);

  /** 复刻原 runAnalysis：逐个 Agent 进入分析态→揭示结论，结尾重绘信心环与综合建议。 */
  const runAnalysis = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || running) return;
    setRunning(true);
    tlRef.current?.kill();
    if (fallbackRef.current) window.clearTimeout(fallbackRef.current);

    const finishRun = () => {
      if (fallbackRef.current) window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
      setAnalyzing(new Set());
      setRunning(false);
    };

    const tl = gsap.timeline({ onComplete: finishRun });
    AGENTS.forEach((_, i) => {
      const card = agentRefs.current[i];
      const body = card?.querySelector<HTMLElement>(".ac-body");
      const stance = card?.querySelector<HTMLElement>(".ac-stance");
      tl.add(() => {
        setAnalyzing((prev) => new Set(prev).add(i));
        if (body && stance) gsap.set([body, stance], { opacity: 0 });
      }, i * 0.34).add(() => {
        setAnalyzing((prev) => {
          const next = new Set(prev);
          next.delete(i);
          return next;
        });
        if (body && stance) gsap.fromTo([stance, body], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05 });
      }, i * 0.34 + 0.55);
    });
    // 结尾重新绘制信心环弧线 + 综合建议回弹。
    tl.add(() => {
      const arc = arcRef.current;
      if (arc) {
        gsap.fromTo(arc, { strokeDashoffset: ARC_LEN }, { strokeDashoffset: ARC_LEN * (1 - ARC_PCT), duration: 0.9, ease: "power2.out" });
      }
      if (decisionRef.current) {
        gsap.fromTo(decisionRef.current, { scale: 0.94, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.5)" });
      }
    }, AGENTS.length * 0.34 + 0.4);
    tlRef.current = tl;
    fallbackRef.current = window.setTimeout(finishRun, AGENTS.length * 340 + 2200);
  };

  // 首次加载后自动跑一次（与原型一致，延迟 650ms；reduced-motion 时跳过）。
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setTimeout(runAnalysis, 650);
    return () => {
      clearTimeout(t);
      if (fallbackRef.current) window.clearTimeout(fallbackRef.current);
      tlRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
              </svg>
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
              <div className="sym-select">
                <span className="sy-ic"><BtcIcon /></span>
                <div>
                  <div className="sy-nm">BTC/USDT</div>
                  <div className="sy-px">$68,610 · +1.4%</div>
                </div>
                <span className="chev"><ChevronDownIcon /></span>
              </div>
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
            <div className="ctrl-blk">
              <label>{t("aiResearch.analysis")}</label>
              <div className="atype">
                {ATYPES.map((opt) => (
                  <label key={opt} className={atype === opt ? "sel" : ""}>
                    <input type="radio" name="atype" checked={atype === opt} onChange={() => setAtype(opt)} />
                    {t(opt)}
                  </label>
                ))}
              </div>
            </div>
            <button className="btn btn-primary run-btn" disabled={running} onClick={runAnalysis}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M5 3l14 9-14 9z" />
              </svg>
              {t("aiResearch.runAnalysis")}
            </button>
            <div className="ctrl-blk" style={{ marginTop: 24 }}>
              <label>{t("aiResearch.history")}</label>
              <div className="hist-item">
                <div>
                  <div className="ht">BTC/USDT · 1H</div>
                  <div className="hd">10:25 · {t("status.watch")}</div>
                </div>
                <span className="hc" style={{ color: "var(--brand)" }}>72%</span>
              </div>
              <div className="hist-item">
                <div>
                  <div className="ht">ETH/USDT · 1H</div>
                  <div className="hd">09:40 · {t("signals.side.long")}</div>
                </div>
                <span className="hc pos">64%</span>
              </div>
              <div className="hist-item">
                <div>
                  <div className="ht">SOL/USDT · 4H</div>
                  <div className="hd">08:55 · {t("market.signal.avoid")}</div>
                </div>
                <span className="hc neg">38%</span>
              </div>
              <div className="hist-item">
                <div>
                  <div className="ht">BTC/USDT · 4H</div>
                  <div className="hd">{t("aiResearch.yesterday")} · {t("signals.side.long")}</div>
                </div>
                <span className="hc pos">69%</span>
              </div>
            </div>
          </div>

          {/* ---------- CENTER: report ---------- */}
          <div>
            <div className="panel card" data-rise data-order={1}>
              <div className="rep-head">
                <div className="rh-main">
                  <div className="rep-pair">
                    <span className="mono">BTC/USDT · 1H</span>
                    <span className="badge badge-neutral" style={{ height: 22 }}>{t("aiResearch.marketTrendUp")}</span>
                  </div>
                  <div className="rep-decision" ref={decisionRef} style={{ color: "var(--warn)" }}>
                    {t("status.watch")}<small>{t("aiResearch.recommendation")}</small>
                  </div>
                  <div className="rep-tags">
                    <span className="badge badge-warn"><span className="dot" />{t("aiResearch.riskMedium")}</span>
                    <span className="badge badge-dry"><span className="dot" />{t("aiResearch.sourceAiStrategy")}</span>
                    <span className="badge badge-neutral">{t("aiResearch.updated1025")}</span>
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
                        strokeDashoffset={ARC_LEN * (1 - ARC_PCT)}
                      />
                    </svg>
                    <span className="rc-num">72%</span>
                  </div>
                  <div className="rc-lab">{t("aiResearch.confidence")}</div>
                </div>
              </div>

              <div className="zones3">
                <div className="zone3">
                  <div className="z-k">{t("aiResearch.entryZone")}</div>
                  <div className="z-v" style={{ color: "var(--brand)" }}>68,100–68,800</div>
                </div>
                <div className="zone3">
                  <div className="z-k">{t("aiResearch.stopLoss")}</div>
                  <div className="z-v neg">66,500</div>
                </div>
                <div className="zone3">
                  <div className="z-k">{t("aiResearch.takeProfit")}</div>
                  <div className="z-v pos">70,500 · 72,000</div>
                </div>
              </div>

              <div className="rep-summary">
                <p>
                  {t("aiResearch.summaryPre")}
                  <b style={{ color: "var(--text)" }}>{t("aiResearch.summaryBold")}</b>
                  {t("aiResearch.summarySuf")}
                </p>
              </div>

              {/* bull vs bear */}
              <div className="bb-meter" data-rise data-order={2}>
                <i className="bull meter-bull" style={{ width: "58%" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px", color: "var(--text-mut)", marginTop: "-12px" }}>
                <span>{t("aiResearch.bull58")}</span>
                <span>{t("aiResearch.bear42")}</span>
              </div>
              <div className="bb">
                <div className="bb-col bb-bull">
                  <h4>
                    <span className="ag-dot" style={{ width: "9px", height: "9px", borderRadius: "50%", background: "var(--success)" }} />
                    {t("aiResearch.bullView")}
                  </h4>
                  <ul>
                    <li>{t("aiResearch.bull.p1")}</li>
                    <li>{t("aiResearch.bull.p2")}</li>
                    <li>{t("aiResearch.bull.p3")}</li>
                  </ul>
                </div>
                <div className="bb-col bb-bear">
                  <h4>
                    <span className="ag-dot" style={{ width: "9px", height: "9px", borderRadius: "50%", background: "var(--danger)" }} />
                    {t("aiResearch.bearView")}
                  </h4>
                  <ul>
                    <li>{t("aiResearch.bear.p1")}</li>
                    <li>{t("aiResearch.bear.p2")}</li>
                    <li>{t("aiResearch.bear.p3")}</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* structured JSON output */}
            <div className="panel card" data-rise data-order={3} style={{ marginTop: 16 }}>
              <div className="card-head">
                <h3>{t("aiResearch.structuredOutput")}</h3>
                <span className="badge badge-run" style={{ height: 22 }}><span className="dot" />{t("aiResearch.auditable")}</span>
              </div>
              <pre className="json-peek">{`{
  `}<span className="jk">"symbol"</span>{`: `}<span className="js">"BTC/USDT"</span>{`,  `}<span className="jk">"timeframe"</span>{`: `}<span className="js">"1h"</span>{`,
  `}<span className="jk">"market_state"</span>{`: `}<span className="js">"trend_up"</span>{`,  `}<span className="jk">"signal"</span>{`: `}<span className="js">"watch"</span>{`,
  `}<span className="jk">"confidence"</span>{`: `}<span className="jn">0.72</span>{`,  `}<span className="jk">"risk_level"</span>{`: `}<span className="js">"medium"</span>{`,
  `}<span className="jk">"entry_zone"</span>{`: [`}<span className="jn">68100</span>{`, `}<span className="jn">68800</span>{`],
  `}<span className="jk">"stop_loss"</span>{`: `}<span className="jn">66500</span>{`,  `}<span className="jk">"take_profit"</span>{`: [`}<span className="jn">70500</span>{`, `}<span className="jn">72000</span>{`],
  `}<span className="jk">"summary"</span>{`: `}<span className="js">"BTC remains in an upward trend but short-term momentum is weakening."</span>{`
}`}</pre>
            </div>
          </div>

          {/* ---------- RIGHT: agents ---------- */}
          <div className="agents-col">
            {AGENTS.map((a, i) => (
              <div
                key={a.nameKey}
                className={`agent-card ${analyzing.has(i) ? "analyzing" : ""}`.trim()}
                data-rise
                data-order={i + 1}
                ref={(el) => {
                  agentRefs.current[i] = el;
                }}
              >
                <div className="ac-head">
                  <span className="ac-dot" style={{ background: a.dot }} />
                  <div>
                    <div className="ac-name">{t(a.nameKey)}</div>
                    <div className="ac-role">{t(a.role)}</div>{/* a.role 已是 i18n key */}
                  </div>
                  <span className={`ac-stance ${a.stanceClass}`.trim()} style={a.stanceStyle}>
                    {t(STANCE_LABELS[a.stance])}
                  </span>
                </div>
                <div className="ac-body">{a.body(t)}</div>
                {analyzing.has(i) && (
                  <div className="ac-loading">
                    <span>{t("aiResearch.analyzing")}</span>
                    <span className="bar">
                      <i />
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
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
