import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Badge } from "@/components/Badge";
import { Switch } from "@/components/Switch";
import "@/pages/bot-wizard/bot-wizard.css";

const TOTAL = 5;

function ArrowLeftIcon() {
  return (
    <svg className="inline-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

/** 步骤条标签 i18n key（按序）。 */
const STEP_LABEL_KEYS = [
  "botWizard.stepBasics",
  "botWizard.stepStrategy",
  "botWizard.stepPairs",
  "botWizard.stepRisk",
  "botWizard.stepReview",
];

/** 顶栏右侧：Dry-run 模拟盘标记。 */
function TopbarRight() {
  const t = useT();
  return (
    <span className="mode-pill mode-dry">
      <span className="dot" />
      <span>{t("botWizard.modeDry")}</span>
    </span>
  );
}

/** 单选 opt-card（radio）。 */
function OptCard({
  selected,
  onSelect,
  style,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div className={`opt-card ${selected ? "sel" : ""}`} style={style} onClick={onSelect}>
      <span className="oc-r" />
      {children}
    </div>
  );
}

export function BotWizardPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const navigate = useNavigate();
  const t = useT();

  // 向导步骤与表单状态。
  const [cur, setCur] = useState(0);
  const [botName, setBotName] = useState("BTC Trend Bot 2");
  const [mode, setMode] = useState<"futures" | "spot">("futures");
  const [run, setRun] = useState<"dry" | "live">("dry");
  const [strat, setStrat] = useState<"trend" | "rsi" | "don">("trend");
  const [pairs, setPairs] = useState<Set<string>>(() => new Set(["BTC/USDT", "ETH/USDT"]));
  const [ack, setAck] = useState(false);
  const [created, setCreated] = useState(false);

  const togglePair = (p: string) => {
    setPairs((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const isLast = cur === TOTAL - 1;
  const nextDisabled = isLast && !ack;

  const onNext = () => {
    if (isLast) {
      if (!ack || created) return;
      setCreated(true);
      setTimeout(() => navigate("/bots"), 700);
      return;
    }
    setCur((c) => Math.min(TOTAL - 1, c + 1));
  };
  const onPrev = () => setCur((c) => Math.max(0, c - 1));

  const nextLabel = isLast ? (created ? t("botWizard.created") : t("botWizard.createBot")) : t("botWizard.next");

  const PAIRS = ["BTC/USDT", "ETH/USDT", "SOL/USDT", "BNB/USDT", "XRP/USDT"];

  return (
    <>
      <Topbar title={t("botWizard.title")} subtitle={t("botWizard.subtitle")} right={<TopbarRight />} />
      <div className="content pg-bot-wizard" ref={contentRef}>
        <div className="wiz" data-rise data-order={1}>
          {/* stepper */}
          <div className="stepper">
            {STEP_LABEL_KEYS.map((labelKey, i) => (
              <div key={labelKey} className={`stp ${i === cur ? "active" : ""} ${i < cur ? "done" : ""}`.replace(/\s+/g, " ").trim()}>
                <span className="sd">{i + 1}</span>
                <span className="sl">{t(labelKey)}</span>
              </div>
            ))}
          </div>

          <div className="panel card">
            {/* STEP 1 */}
            <div className={`step ${cur === 0 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("botWizard.basicsTitle")}</h3>
              <p className="tiny muted" style={{ marginBottom: 20 }}>
                {t("botWizard.basicsDesc")}
              </p>
              <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="fg">
                  <label>{t("botWizard.botName")}</label>
                  <input value={botName} onChange={(e) => setBotName(e.target.value)} />
                </div>
                <div className="fg">
                  <label>{t("botWizard.exchangeAccount")}</label>
                  <select defaultValue="binance-futures">
                    <option value="binance-futures">{t("botWizard.binanceDefault")}</option>
                    <option value="bybit-spot">{t("botWizard.bybitSpot")}</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <label className="fg" style={{ marginBottom: 9, display: "block", fontSize: 12.5, color: "var(--text-dim)" }}>
                  {t("botWizard.tradeModeLabel")}
                </label>
                <div className="grid g-2">
                  <OptCard selected={mode === "futures"} onSelect={() => setMode("futures")}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{t("botWizard.futures")}</div>
                      <div className="tiny muted">{t("botWizard.futuresDesc")}</div>
                    </div>
                  </OptCard>
                  <OptCard selected={mode === "spot"} onSelect={() => setMode("spot")}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{t("botWizard.spot")}</div>
                      <div className="tiny muted">{t("botWizard.spotDesc")}</div>
                    </div>
                  </OptCard>
                </div>
              </div>
              <div style={{ marginTop: 16 }}>
                <label className="fg" style={{ marginBottom: 9, display: "block", fontSize: 12.5, color: "var(--text-dim)" }}>
                  {t("botWizard.runModeLabel")}
                </label>
                <div className="grid g-2">
                  <OptCard selected={run === "dry"} onSelect={() => setRun("dry")}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {t("botWizard.modeDry")}{" "}
                        <Badge variant="dry" height={20}>
                          {t("botWizard.recommended")}
                        </Badge>
                      </div>
                      <div className="tiny muted">{t("botWizard.dryNoRisk")}</div>
                    </div>
                  </OptCard>
                  <OptCard selected={run === "live"} onSelect={() => setRun("live")} style={{ opacity: 0.7 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {t("botWizard.live")}{" "}
                        <Badge variant="live" height={20}>
                          {t("botWizard.strongConfirm")}
                        </Badge>
                      </div>
                      <div className="tiny muted">{t("botWizard.liveNeeds")}</div>
                    </div>
                  </OptCard>
                </div>
              </div>
            </div>

            {/* STEP 2 */}
            <div className={`step ${cur === 1 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("botWizard.strategyTitle")}</h3>
              <p className="tiny muted" style={{ marginBottom: 20 }}>
                {t("botWizard.strategyDesc")}
              </p>
              <div className="grid" style={{ gap: 10 }}>
                <OptCard selected={strat === "trend"} onSelect={() => setStrat("trend")}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      Trend EMA RSI V1{" "}
                      <Badge variant="warn" height={20}>
                        {t("botWizard.riskMed")}
                      </Badge>
                    </div>
                    <div className="tiny muted">{t("botWizard.trendStratDesc")}</div>
                  </div>
                </OptCard>
                <OptCard selected={strat === "rsi"} onSelect={() => setStrat("rsi")}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      RSI Bollinger Reversion{" "}
                      <Badge variant="warn" height={20}>
                        {t("botWizard.riskMed")}
                      </Badge>
                    </div>
                    <div className="tiny muted">{t("botWizard.rsiStratDesc")}</div>
                  </div>
                </OptCard>
                <OptCard selected={strat === "don"} onSelect={() => setStrat("don")}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      Donchian Breakout{" "}
                      <Badge variant="live" height={20}>
                        {t("botWizard.riskHigh")}
                      </Badge>
                    </div>
                    <div className="tiny muted">{t("botWizard.donStratDesc")}</div>
                  </div>
                </OptCard>
              </div>
            </div>

            {/* STEP 3 */}
            <div className={`step ${cur === 2 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("botWizard.pairsTitle")}</h3>
              <p className="tiny muted" style={{ marginBottom: 18 }}>
                {t("botWizard.pairsDesc")}
              </p>
              <label className="fg" style={{ marginBottom: 9, display: "block", fontSize: 12.5, color: "var(--text-dim)" }}>
                {t("botWizard.pairListLabel")}
              </label>
              <div className="pill-pick" style={{ marginBottom: 20 }}>
                {PAIRS.map((p) => (
                  <span key={p} className={`pp ${pairs.has(p) ? "on" : ""}`.trim()} onClick={() => togglePair(p)}>
                    {p}
                  </span>
                ))}
                <span className="pp">{t("botWizard.addPair")}</span>
              </div>
              <div className="form-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                <div className="fg">
                  <label>{t("botWizard.stakeCurrency")}</label>
                  <select defaultValue="USDT">
                    <option>USDT</option>
                  </select>
                </div>
                <div className="fg">
                  <label>{t("botWizard.stakeAmount")}</label>
                  <input defaultValue="1,000" />
                </div>
                <div className="fg">
                  <label>{t("botWizard.maxOpenTrades")}</label>
                  <input defaultValue="3" />
                </div>
                <div className="fg">
                  <label>{t("botWizard.timeframe")}</label>
                  <select defaultValue="15m">
                    <option>15m</option>
                    <option>5m</option>
                    <option>1h</option>
                  </select>
                </div>
                <div className="fg">
                  <label>{t("botWizard.stoploss")}</label>
                  <input defaultValue="-6%" />
                </div>
                <div className="fg">
                  <label>{t("botWizard.trailingStop")}</label>
                  <input defaultValue="1.5%" />
                </div>
              </div>
            </div>

            {/* STEP 4 */}
            <div className={`step ${cur === 3 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("botWizard.riskTitle")}</h3>
              <p className="tiny muted" style={{ marginBottom: 18 }}>
                {t("botWizard.riskDesc")}
              </p>
              <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="fg">
                  <label>{t("botWizard.dailyLossLabel")}</label>
                  <input defaultValue="3%" />
                </div>
                <div className="fg">
                  <label>{t("botWizard.maxDrawdownLabel")}</label>
                  <input defaultValue="10%" />
                </div>
                <div className="fg">
                  <label>{t("botWizard.maxPositionLabel")}</label>
                  <input defaultValue="5%" />
                </div>
                <div className="fg">
                  <label>{t("botWizard.maxLeverageLabel")}</label>
                  <input defaultValue="3x" />
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.cooldownLabel")}</div>
                    <div className="sr-d">{t("botWizard.cooldownDesc")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.newsFilter")}</div>
                    <div className="sr-d">{t("botWizard.newsFilterDesc")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.volFilter")}</div>
                    <div className="sr-d">{t("botWizard.volFilterDesc")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.apiAutoHalt")}</div>
                    <div className="sr-d">{t("botWizard.apiAutoHaltDesc")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
              </div>
            </div>

            {/* STEP 5 */}
            <div className={`step ${cur === 4 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("botWizard.reviewTitle")}</h3>
              <p className="tiny muted" style={{ marginBottom: 18 }}>
                {t("botWizard.reviewDesc")}
              </p>
              <div style={{ border: "1px solid var(--line)", borderRadius: "var(--r-md)", padding: "16px 18px", background: "rgba(148,163,184,.02)" }}>
                <div className="sum-row">
                  <span className="k">{t("botWizard.botName")}</span>
                  <span className="v">{botName}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.exchangeMode")}</span>
                  <span className="v">{t("botWizard.binanceFutures")}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.runMode")}</span>
                  <span className="v" style={{ color: "#93C5FD" }}>
                    {t("botWizard.modeDry")}
                  </span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.strategyRow")}</span>
                  <span className="v">Trend EMA RSI V1</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("th.pair")}</span>
                  <span className="v">BTC/USDT · ETH/USDT</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.positionMax")}</span>
                  <span className="v mono">1,000 USDT · 3</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.stopTrailing")}</span>
                  <span className="v mono">-6% · 1.5%</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.riskSummary")}</span>
                  <span className="v">{t("botWizard.riskSummaryVal")}</span>
                </div>
              </div>
              <div className={`ack ${ack ? "on" : ""}`} onClick={() => setAck((v) => !v)}>
                <span className="ack-box" />
                <div className="tiny" style={{ color: "var(--text-dim)", lineHeight: 1.6 }}>
                  {t("botWizard.ackPrefix")}{" "}
                  <b style={{ color: "#93C5FD" }}>{t("botWizard.modeDry")}</b> {t("botWizard.ackSuffix")}
                </div>
              </div>
            </div>

            {/* footer */}
            <div className="wiz-foot">
              <button className="btn btn-ghost" style={{ visibility: cur === 0 ? "hidden" : "visible" }} onClick={onPrev}>
                <ArrowLeftIcon />
                {t("botWizard.prev")}
              </button>
              <div className="spacer" />
              <span className="tiny muted">
                {t("botWizard.step")} {cur + 1} / {TOTAL}
              </span>
              <button
                className={`btn ${!isLast || ack ? "btn-primary" : ""}`.trim()}
                style={{ opacity: nextDisabled ? 0.5 : 1, pointerEvents: nextDisabled || created ? "none" : "auto" }}
                onClick={onNext}
              >
                {nextLabel}
                {!isLast && <ArrowRightIcon />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
