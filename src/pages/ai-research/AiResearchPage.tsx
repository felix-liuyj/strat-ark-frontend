import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import "@/pages/ai-research/ai-research.css";

/** 翻译函数类型（用于 Agent 卡片正文按渲染时语言出文）。 */
type TFn = (src: string) => string;

/** 置信度环弧长与百分比（对应原 data-arc / data-len / data-pct）。 */
const ARC_LEN = 251;
const ARC_PCT = 0.72;

const TIMEFRAMES = ["15m", "1H", "4H", "1D"] as const;
const ATYPES = ["综合分析 Full", "技术面 Technical", "情绪面 Sentiment", "风险评估 Risk"] as const;

interface AgentDef {
  dot: string;
  name: string;
  role: string;
  stanceClass: string;
  stanceStyle: React.CSSProperties;
  stanceLabel: string;
  /** 正文按渲染时语言出文（含内联 <b> 分片）。 */
  body: (t: TFn) => React.ReactNode;
}

/** 右侧 6 个 Agent 卡片数据（与设计稿文案/顺序完全一致）。 */
const AGENTS: AgentDef[] = [
  {
    dot: "var(--blue)",
    name: "Technical Analyst",
    role: "技术指标分析",
    stanceClass: "",
    stanceStyle: { color: "var(--warn)", background: "rgba(245,158,11,.12)" },
    stanceLabel: "Neutral",
    body: (t) => (
      <>
        {t("EMA 多头排列维持，")}<b>{t("RSI 58 自高位回落")}</b>{t("，MACD 红柱收敛。短期动量走弱，关注 68.1K 回踩支撑。")}
      </>
    ),
  },
  {
    dot: "var(--brand)",
    name: "Sentiment Analyst",
    role: "新闻 / 社交情绪",
    stanceClass: "pos",
    stanceStyle: { background: "rgba(34,197,94,.12)" },
    stanceLabel: "Mild Bull",
    body: (t) => (
      <>
        {t("资金费率正常，社交热度回升但未过热，")}<b>{t("无重大利空新闻")}</b>{t("。情绪中性偏多。")}
      </>
    ),
  },
  {
    dot: "var(--success)",
    name: "Bull Researcher",
    role: "多头研究",
    stanceClass: "pos",
    stanceStyle: { background: "rgba(34,197,94,.12)" },
    stanceLabel: "Long",
    body: (t) => (
      <>
        {t("趋势结构完好，")}<b>{t("68K 突破有效")}</b>{t("，现货净流入支撑上行。目标 70.5K / 72K。")}
      </>
    ),
  },
  {
    dot: "var(--danger)",
    name: "Bear Researcher",
    role: "空头研究",
    stanceClass: "neg",
    stanceStyle: { background: "rgba(239,68,68,.12)" },
    stanceLabel: "Caution",
    body: (t) => (
      <>
        {t("顶背离风险与上方套牢盘，")}<b>{t("量能不足")}</b>{t("。跌破 66.5K 趋势失效。")}
      </>
    ),
  },
  {
    dot: "var(--warn)",
    name: "Risk Manager",
    role: "风险评估",
    stanceClass: "",
    stanceStyle: { color: "var(--warn)", background: "rgba(245,158,11,.12)" },
    stanceLabel: "Medium",
    body: (t) => (
      <>
        {t("波动率中性。建议")}<b>{t("中等仓位")}</b>{t("，单笔风险 ≤ 5%，硬止损 66.5K，避免追高。")}
      </>
    ),
  },
  {
    dot: "var(--blue-soft)",
    name: "Portfolio Manager",
    role: "仓位建议",
    stanceClass: "",
    stanceStyle: { color: "#93C5FD", background: "rgba(59,130,246,.12)" },
    stanceLabel: "30% Pos",
    body: (t) => (
      <>
        {t("综合各 Agent，")}<b>{t("建议观望并预留 30% 仓位")}</b>{t("，等待回踩确认后分批入场。")}
      </>
    ),
  },
];

export function AiResearchPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  const [timeframe, setTimeframe] = useState<string>("1H");
  const [atype, setAtype] = useState<string>("综合分析 Full");
  const [running, setRunning] = useState(false);
  // 正在分析的 Agent 索引集合（控制 .analyzing 与 loading 行的显隐）。
  const [analyzing, setAnalyzing] = useState<Set<number>>(new Set());

  const agentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const arcRef = useRef<SVGCircleElement>(null);
  const decisionRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  /** 复刻原 runAnalysis：逐个 Agent 进入分析态→揭示结论，结尾重绘信心环与综合建议。 */
  const runAnalysis = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || running) return;
    setRunning(true);
    tlRef.current?.kill();

    const tl = gsap.timeline({ onComplete: () => setRunning(false) });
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
  };

  // 首次加载后自动跑一次（与原型一致，延迟 650ms；reduced-motion 时跳过）。
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setTimeout(runAnalysis, 650);
    return () => {
      clearTimeout(t);
      tlRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Topbar
        title="AI Research Room"
        subtitle={t("多智能体协作投研会议室 · 结构化报告")}
        right={
          <>
            <span className="mode-pill mode-dry">
              <span className="dot" />
              <span>{t("Dry-run 模拟盘")}</span>
            </span>
            <button className="icon-btn" aria-label="notifications">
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
              <label>{t("交易对 · Symbol")}</label>
              <div className="sym-select">
                <span className="sy-ic">₿</span>
                <div>
                  <div className="sy-nm">BTC/USDT</div>
                  <div className="sy-px">$68,610 · +1.4%</div>
                </div>
                <span className="chev">▾</span>
              </div>
            </div>
            <div className="ctrl-blk">
              <label>{t("时间周期 · Timeframe")}</label>
              <div className="tf-seg">
                {TIMEFRAMES.map((tf) => (
                  <button key={tf} className={timeframe === tf ? "on" : ""} onClick={() => setTimeframe(tf)}>
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <div className="ctrl-blk">
              <label>{t("分析类型 · Analysis")}</label>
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
              {t("运行分析 Run Analysis")}
            </button>
            <div className="ctrl-blk" style={{ marginTop: 24 }}>
              <label>{t("历史报告 · History")}</label>
              <div className="hist-item">
                <div>
                  <div className="ht">BTC/USDT · 1H</div>
                  <div className="hd">10:25 · Watch</div>
                </div>
                <span className="hc" style={{ color: "var(--brand)" }}>72%</span>
              </div>
              <div className="hist-item">
                <div>
                  <div className="ht">ETH/USDT · 1H</div>
                  <div className="hd">09:40 · Long</div>
                </div>
                <span className="hc pos">64%</span>
              </div>
              <div className="hist-item">
                <div>
                  <div className="ht">SOL/USDT · 4H</div>
                  <div className="hd">08:55 · Avoid</div>
                </div>
                <span className="hc neg">38%</span>
              </div>
              <div className="hist-item">
                <div>
                  <div className="ht">BTC/USDT · 4H</div>
                  <div className="hd">{t("昨日")} · Long</div>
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
                    <span className="badge badge-neutral" style={{ height: 22 }}>Market: Trend Up ↑</span>
                  </div>
                  <div className="rep-decision" ref={decisionRef} style={{ color: "var(--warn)" }}>
                    Watch<small>{t("综合建议")}</small>
                  </div>
                  <div className="rep-tags">
                    <span className="badge badge-warn"><span className="dot" />Risk: Medium</span>
                    <span className="badge badge-dry"><span className="dot" />Source: AI + Strategy</span>
                    <span className="badge badge-neutral">{t("更新 10:25")}</span>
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
                  <div className="rc-lab">{t("Confidence 信心")}</div>
                </div>
              </div>

              <div className="zones3">
                <div className="zone3">
                  <div className="z-k">{t("Entry · 入场区间")}</div>
                  <div className="z-v" style={{ color: "var(--brand)" }}>68,100–68,800</div>
                </div>
                <div className="zone3">
                  <div className="z-k">{t("Stop Loss · 止损")}</div>
                  <div className="z-v neg">66,500</div>
                </div>
                <div className="zone3">
                  <div className="z-k">{t("Take Profit · 止盈")}</div>
                  <div className="z-v pos">70,500 · 72,000</div>
                </div>
              </div>

              <div className="rep-summary">
                <p>
                  {t("BTC 维持上升趋势，但短期动量走弱、量能未能持续放大。情绪面中性偏多，资金费率处于正常区间。建议")}
                  <b style={{ color: "var(--text)" }}>{t("观望为主")}</b>
                  {t("，等待价格回踩 68,100–68,800 区间企稳后再考虑入场；若有效跌破 66,500 支撑则趋势假设失效。建议中等仓位、单笔风险不超过账户 5%。")}
                </p>
              </div>

              {/* bull vs bear */}
              <div className="bb-meter" data-rise data-order={2}>
                <i className="bull meter-bull" style={{ width: "58%" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px", color: "var(--text-mut)", marginTop: "-12px" }}>
                <span>{t("多头 Bull 58%")}</span>
                <span>{t("空头 Bear 42%")}</span>
              </div>
              <div className="bb">
                <div className="bb-col bb-bull">
                  <h4>
                    <span className="ag-dot" style={{ width: "9px", height: "9px", borderRadius: "50%", background: "var(--success)" }} />
                    {t("Bull Researcher · 多头观点")}
                  </h4>
                  <ul>
                    <li>{t("高点持续抬升，68K 阻力突破有效，趋势结构完好。")}</li>
                    <li>{t("现货持续净流入，ETF 资金面偏正向。")}</li>
                    <li>{t("回调缩量，抛压有限。")}</li>
                  </ul>
                </div>
                <div className="bb-col bb-bear">
                  <h4>
                    <span className="ag-dot" style={{ width: "9px", height: "9px", borderRadius: "50%", background: "var(--danger)" }} />
                    {t("Bear Researcher · 空头观点")}
                  </h4>
                  <ul>
                    <li>{t("RSI 出现顶背离，短线动量减弱。")}</li>
                    <li>{t("上方存在套牢盘，70K–72K 抛压较重。")}</li>
                    <li>{t("突破量能不足，存在假突破风险。")}</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* structured JSON output */}
            <div className="panel card" data-rise data-order={3} style={{ marginTop: 16 }}>
              <div className="card-head">
                <h3>{t("Structured Output · 结构化 JSON")}</h3>
                <span className="badge badge-run" style={{ height: 22 }}><span className="dot" />{t("可审计")}</span>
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
                key={a.name}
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
                    <div className="ac-name">{a.name}</div>
                    <div className="ac-role">{t(a.role)}</div>
                  </div>
                  <span className={`ac-stance ${a.stanceClass}`.trim()} style={a.stanceStyle}>
                    {a.stanceLabel}
                  </span>
                </div>
                <div className="ac-body">{a.body(t)}</div>
                {analyzing.has(i) && (
                  <div className="ac-loading">
                    <span>Analyzing…</span>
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
            {t("AI 分析为")}<b style={{ color: "var(--text)" }}>{t("辅助决策")}</b>
            {t("，不构成投资建议，也不保证收益结果。是否允许策略使用该信号需经风控审核与人工确认。加密资产交易具有较高风险，请审慎评估。")}
          </p>
        </div>
      </div>
    </>
  );
}
