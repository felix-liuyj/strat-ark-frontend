import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Badge } from "@/components/Badge";
import { Switch } from "@/components/Switch";
import "@/pages/bot-wizard/bot-wizard.css";

const TOTAL = 5;
const STEP_LABELS = ["基本信息", "选择策略", "交易对与参数", "风控规则", "确认启动"];

/** 顶栏右侧：Dry-run 模拟盘标记。 */
function TopbarRight() {
  const t = useT();
  return (
    <span className="mode-pill mode-dry">
      <span className="dot" />
      <span>{t("Dry-run 模拟盘")}</span>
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

  const nextLabel = isLast ? (created ? t("已创建 ✓") : t("创建 Bot ✓")) : t("下一步 →");

  const PAIRS = ["BTC/USDT", "ETH/USDT", "SOL/USDT", "BNB/USDT", "XRP/USDT"];

  return (
    <>
      <Topbar title={t("创建 Bot")} subtitle={t("配置交易机器人 · 默认以 Dry-run 模拟盘创建")} right={<TopbarRight />} />
      <div className="content pg-bot-wizard" ref={contentRef}>
        <div className="wiz" data-rise data-order={1}>
          {/* stepper */}
          <div className="stepper">
            {STEP_LABELS.map((label, i) => (
              <div key={label} className={`stp ${i === cur ? "active" : ""} ${i < cur ? "done" : ""}`.replace(/\s+/g, " ").trim()}>
                <span className="sd">{i + 1}</span>
                <span className="sl">{t(label)}</span>
              </div>
            ))}
          </div>

          <div className="panel card">
            {/* STEP 1 */}
            <div className={`step ${cur === 0 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("基本信息 · Basics")}</h3>
              <p className="tiny muted" style={{ marginBottom: 20 }}>
                {t("为机器人命名并选择交易所账户与运行模式。")}
              </p>
              <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="fg">
                  <label>{t("Bot 名称")}</label>
                  <input value={botName} onChange={(e) => setBotName(e.target.value)} />
                </div>
                <div className="fg">
                  <label>{t("交易所账户")}</label>
                  <select defaultValue="Binance Futures · 默认">
                    <option>{t("Binance Futures · 默认")}</option>
                    <option>Bybit Spot</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <label className="fg" style={{ marginBottom: 9, display: "block", fontSize: 12.5, color: "var(--text-dim)" }}>
                  {t("交易模式 · Trade Mode")}
                </label>
                <div className="grid g-2">
                  <OptCard selected={mode === "futures"} onSelect={() => setMode("futures")}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{t("合约 Futures")}</div>
                      <div className="tiny muted">{t("支持多空与杠杆")}</div>
                    </div>
                  </OptCard>
                  <OptCard selected={mode === "spot"} onSelect={() => setMode("spot")}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{t("现货 Spot")}</div>
                      <div className="tiny muted">{t("仅做多、无杠杆")}</div>
                    </div>
                  </OptCard>
                </div>
              </div>
              <div style={{ marginTop: 16 }}>
                <label className="fg" style={{ marginBottom: 9, display: "block", fontSize: 12.5, color: "var(--text-dim)" }}>
                  {t("运行模式 · Run Mode")}
                </label>
                <div className="grid g-2">
                  <OptCard selected={run === "dry"} onSelect={() => setRun("dry")}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {t("Dry-run 模拟盘")}{" "}
                        <Badge variant="dry" height={20}>
                          {t("推荐")}
                        </Badge>
                      </div>
                      <div className="tiny muted">{t("无真实资金风险")}</div>
                    </div>
                  </OptCard>
                  <OptCard selected={run === "live"} onSelect={() => setRun("live")} style={{ opacity: 0.7 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {t("Live 实盘")}{" "}
                        <Badge variant="live" height={20}>
                          {t("需强确认")}
                        </Badge>
                      </div>
                      <div className="tiny muted">{t("需回测 + 风控 + 授权")}</div>
                    </div>
                  </OptCard>
                </div>
              </div>
            </div>

            {/* STEP 2 */}
            <div className={`step ${cur === 1 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("选择策略 · Strategy")}</h3>
              <p className="tiny muted" style={{ marginBottom: 20 }}>
                {t("选择一个可执行策略，机器人将严格按规则执行。")}
              </p>
              <div className="grid" style={{ gap: 10 }}>
                <OptCard selected={strat === "trend"} onSelect={() => setStrat("trend")}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      Trend EMA RSI V1{" "}
                      <Badge variant="warn" height={20}>
                        {t("中风险")}
                      </Badge>
                    </div>
                    <div className="tiny muted">{t("趋势跟踪 · 15m/1h · 回测 +18.4%")}</div>
                  </div>
                </OptCard>
                <OptCard selected={strat === "rsi"} onSelect={() => setStrat("rsi")}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      RSI Bollinger Reversion{" "}
                      <Badge variant="warn" height={20}>
                        {t("中风险")}
                      </Badge>
                    </div>
                    <div className="tiny muted">{t("均值回归 · 5m/15m · 回测 +11.2%")}</div>
                  </div>
                </OptCard>
                <OptCard selected={strat === "don"} onSelect={() => setStrat("don")}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      Donchian Breakout{" "}
                      <Badge variant="live" height={20}>
                        {t("高风险")}
                      </Badge>
                    </div>
                    <div className="tiny muted">{t("突破 · 1h/4h · 回测 +24.6%")}</div>
                  </div>
                </OptCard>
              </div>
            </div>

            {/* STEP 3 */}
            <div className={`step ${cur === 2 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("交易对与参数 · Pairs & Params")}</h3>
              <p className="tiny muted" style={{ marginBottom: 18 }}>
                {t("选择交易对并设置仓位与执行参数。")}
              </p>
              <label className="fg" style={{ marginBottom: 9, display: "block", fontSize: 12.5, color: "var(--text-dim)" }}>
                {t("交易对 · Pair List")}
              </label>
              <div className="pill-pick" style={{ marginBottom: 20 }}>
                {PAIRS.map((p) => (
                  <span key={p} className={`pp ${pairs.has(p) ? "on" : ""}`.trim()} onClick={() => togglePair(p)}>
                    {p}
                  </span>
                ))}
                <span className="pp">{t("+ 添加")}</span>
              </div>
              <div className="form-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                <div className="fg">
                  <label>Stake Currency</label>
                  <select defaultValue="USDT">
                    <option>USDT</option>
                  </select>
                </div>
                <div className="fg">
                  <label>Stake Amount</label>
                  <input defaultValue="1,000" />
                </div>
                <div className="fg">
                  <label>Max Open Trades</label>
                  <input defaultValue="3" />
                </div>
                <div className="fg">
                  <label>Timeframe</label>
                  <select defaultValue="15m">
                    <option>15m</option>
                    <option>5m</option>
                    <option>1h</option>
                  </select>
                </div>
                <div className="fg">
                  <label>Stoploss</label>
                  <input defaultValue="-6%" />
                </div>
                <div className="fg">
                  <label>Trailing Stop</label>
                  <input defaultValue="1.5%" />
                </div>
              </div>
            </div>

            {/* STEP 4 */}
            <div className={`step ${cur === 3 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("风控规则 · Risk")}</h3>
              <p className="tiny muted" style={{ marginBottom: 18 }}>
                {t("风控始终优先：触发硬性限额将自动拦截订单或停机。")}
              </p>
              <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="fg">
                  <label>{t("单日最大亏损")} Daily Loss</label>
                  <input defaultValue="3%" />
                </div>
                <div className="fg">
                  <label>{t("最大回撤")} Max Drawdown</label>
                  <input defaultValue="10%" />
                </div>
                <div className="fg">
                  <label>{t("单笔最大仓位")} Max Position</label>
                  <input defaultValue="5%" />
                </div>
                <div className="fg">
                  <label>{t("最大杠杆")} Max Leverage</label>
                  <input defaultValue="3x" />
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("连续亏损冷却")} Cooldown</div>
                    <div className="sr-d">{t("连亏 3 次后暂停 6 小时。")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("新闻风险过滤")}</div>
                    <div className="sr-d">{t("重大事件前禁止开仓。")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("波动率过滤")}</div>
                    <div className="sr-d">{t("波动异常时降低仓位。")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("API 异常自动停机")}</div>
                    <div className="sr-d">{t("交易所延迟或 API 异常时停止。")}</div>
                  </div>
                  <Switch defaultOn />
                </div>
              </div>
            </div>

            {/* STEP 5 */}
            <div className={`step ${cur === 4 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("确认启动 · Review")}</h3>
              <p className="tiny muted" style={{ marginBottom: 18 }}>
                {t("确认配置并以 Dry-run 模拟盘创建机器人。")}
              </p>
              <div style={{ border: "1px solid var(--line)", borderRadius: "var(--r-md)", padding: "16px 18px", background: "rgba(148,163,184,.02)" }}>
                <div className="sum-row">
                  <span className="k">{t("Bot 名称")}</span>
                  <span className="v">{botName}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("交易所 / 模式")}</span>
                  <span className="v">{t("Binance Futures · 合约")}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("运行模式")}</span>
                  <span className="v" style={{ color: "#93C5FD" }}>
                    {t("Dry-run 模拟盘")}
                  </span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("策略")}</span>
                  <span className="v">Trend EMA RSI V1</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("交易对")}</span>
                  <span className="v">BTC/USDT · ETH/USDT</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("仓位 / 最大持仓")}</span>
                  <span className="v mono">1,000 USDT · 3</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("止损 / 移动止损")}</span>
                  <span className="v mono">-6% · 1.5%</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("风控")}</span>
                  <span className="v">{t("日亏 3% · 回撤 10% · 杠杆 3x")}</span>
                </div>
              </div>
              <div className={`ack ${ack ? "on" : ""}`} onClick={() => setAck((v) => !v)}>
                <span className="ack-box" />
                <div className="tiny" style={{ color: "var(--text-dim)", lineHeight: 1.6 }}>
                  {t("我已阅读并理解：加密资产交易具有较高风险，本平台不构成投资建议、不保证收益。当前以")}{" "}
                  <b style={{ color: "#93C5FD" }}>{t("Dry-run 模拟盘")}</b> {t("创建，切换实盘需另行通过风控检查与二次确认。")}
                </div>
              </div>
            </div>

            {/* footer */}
            <div className="wiz-foot">
              <button className="btn btn-ghost" style={{ visibility: cur === 0 ? "hidden" : "visible" }} onClick={onPrev}>
                {t("← 上一步")}
              </button>
              <div className="spacer" />
              <span className="tiny muted">
                {t("步骤")} {cur + 1} / {TOTAL}
              </span>
              <button
                className={`btn ${!isLast || ack ? "btn-primary" : ""}`.trim()}
                style={{ opacity: nextDisabled ? 0.5 : 1, pointerEvents: nextDisabled || created ? "none" : "auto" }}
                onClick={onNext}
              >
                {nextLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
