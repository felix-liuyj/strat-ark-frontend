import { useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { Switch } from "@/components/Switch";
import { createBot } from "@/api/bots";
import { listExchanges } from "@/api/exchanges";
import { listStrategies } from "@/api/strategy";
import type { BotCreatePayload } from "@/types/bots";
import type { ExchangeAccount } from "@/types/exchanges";
import type { StrategyListItem, StrategyRisk } from "@/types/strategy";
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

/** 可选交易对（执行参数固定清单，与后端 freqtrade 白名单对齐）。 */
const PAIRS = ["BTC/USDT", "ETH/USDT", "SOL/USDT", "BNB/USDT", "XRP/USDT"];

/** 策略风险 → Badge 变体映射。 */
const RISK_BADGE: Record<StrategyRisk, BadgeVariant> = {
  low: "run",
  medium: "warn",
  high: "live",
};

/** 顶栏右侧：运行模式标记（dry / live）。 */
function TopbarRight({ live }: { live: boolean }) {
  const t = useT();
  return (
    <span className={`mode-pill ${live ? "mode-live" : "mode-dry"}`}>
      <span className="dot" />
      <span>{live ? t("botWizard.live") : t("botWizard.modeDry")}</span>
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
    <div className={`opt-card ${selected ? "sel" : ""}`} style={style} role="radio" tabIndex={0} aria-checked={selected}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); onSelect(); } }} onClick={onSelect}>
      <span className="oc-r" />
      {children}
    </div>
  );
}

/** 解析仓位和持仓数，拒绝夹杂非数字的输入。 */
function parseNumber(value: string): number {
  const parsed = Number(value.trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

function validLimit(value: string, field: string): boolean {
  const raw = value.trim();
  if (raw.length > 20) return false;
  if (field === "maxLeverage") return /^[0-9]+(?:\.[0-9]+)?x?$/.test(raw) && Number(raw.replace(/x$/, "")) >= 1;
  const percent = field === "stoploss" ? raw.replace(/^-/, "") : raw;
  if (!/^[0-9]+(?:\.[0-9]+)?%?$/.test(percent)) return false;
  const number = Number(percent.replace(/%$/, ""));
  return number <= 100 && (number > 0 || field === "trailingStop");
}

function LimitInput({ field, value, change }: { field: string; value: string; change: (value: string) => void }) {
  const t = useT();
  const valid = validLimit(value, field);
  const id = `limit-${field}`;
  return (
    <>
      <input id={id} maxLength={20} aria-invalid={!valid} aria-describedby={valid ? undefined : id + "-error"}
        value={value} onChange={(event) => change(event.target.value)} />
      {!valid && <span className="tiny neg" role="alert" id={id + "-error"}>
        {t(field === "maxLeverage" ? "botWizard.invalidLeverage" : "botWizard.invalidPercent")}
      </span>}
    </>
  );
}

export function BotWizardPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const navigate = useNavigate();
  const ui = useUI();
  const t = useT();

  // 选择项：交易所账户、策略（接真实后端）。
  const exchanges = useApi<ExchangeAccount[]>(() => listExchanges(), []);
  const strategies = useApi<StrategyListItem[]>(() => listStrategies(), []);
  const exchangeList = exchanges.data ?? [];
  const strategyList = (strategies.data ?? []).filter((s) => s.runnable !== false);

  // 向导步骤与表单状态。
  const [cur, setCur] = useState(0);
  const [params] = useSearchParams();
  const pair = params.get("symbol")?.toUpperCase().match(/^[A-Z0-9]{1,30}\/USDT$/)?.[0];
  const [botName, setBotName] = useState(pair ? `${pair} Bot` : "BTC Trend Bot 2");
  const [mode, setMode] = useState<"futures" | "spot">(params.get("market") === "spot" ? "spot" : "futures");
  const [exchangeAccountId, setExchangeAccountId] = useState<number | null>(null);
  const [strategyId, setStrategyId] = useState<number | null>(() => Number(params.get("strategyId")) || null);
  const [customPair, setCustomPair] = useState("");
  const [extraPairs, setExtraPairs] = useState<string[]>(pair && !PAIRS.includes(pair) ? [pair] : []);
  const [pairs, setPairs] = useState<Set<string>>(() => new Set(pair ? [pair] : ["BTC/USDT", "ETH/USDT"]));
  // STEP 3 执行参数。
  const [stakeCurrency, setStakeCurrency] = useState("USDT");
  const [stakeAmount, setStakeAmount] = useState("1000");
  const [maxOpenTrades, setMaxOpenTrades] = useState("3");
  const [timeframe, setTimeframe] = useState("15m");
  const [stoploss, setStoploss] = useState("-6%");
  const [trailingStop, setTrailingStop] = useState("1.5%");
  // STEP 4 风控规则。
  const [dailyLossLimit, setDailyLossLimit] = useState("3%");
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState("10%");
  const [maxPosition, setMaxPosition] = useState("5%");
  const [maxLeverage, setMaxLeverage] = useState("3x");
  const [cooldown, setCooldown] = useState(true);
  const [newsFilter, setNewsFilter] = useState(true);
  const [volFilter, setVolFilter] = useState(true);
  const [apiAutoHalt, setApiAutoHalt] = useState(true);

  const [ack, setAck] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  const togglePair = (p: string) => {
    setPairs((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const addPair = () => {
    const symbol = customPair.trim().toUpperCase();
    const pair = symbol.includes("/") ? symbol : symbol + "/USDT";
    if (!/^[A-Z0-9]{1,30}\/USDT$/.test(pair)) {
      ui.toast(t("botWizard.invalidPair"), "warn");
      return;
    }
    if (!PAIRS.includes(pair) && !extraPairs.includes(pair)) setExtraPairs([...extraPairs, pair]);
    setPairs(new Set([...pairs, pair]));
    setCustomPair("");
  };

  const isLast = cur === TOTAL - 1;
  const nextDisabled = isLast && !ack;
  const validateLimits = (step: number) => {
    const values = step === 2 ? { stoploss, trailingStop } : { dailyLossLimit, maxDrawdownLimit, maxPosition, maxLeverage };
    const invalid = Object.entries(values).find(([key, value]) => !validLimit(value, key));
    if (!invalid) return true;
    const input = document.getElementById(`limit-${invalid[0]}`);
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
    return false;
  };

  // 选中实体（用于复核摘要展示）。
  const selectedExchange = useMemo(
    () => exchangeList.find((ex) => ex.id === exchangeAccountId) ?? null,
    [exchangeList, exchangeAccountId],
  );
  const selectedStrategy = useMemo(
    () => strategyList.find((s) => s.id === strategyId) ?? null,
    [strategyList, strategyId],
  );

  /** 校验必填项；缺失则提示并返回 false。 */
  const validate = (): boolean => {
    if (!botName.trim() || parseNumber(stakeAmount) <= 0 || parseNumber(maxOpenTrades) <= 0 ||
        !Number.isInteger(parseNumber(maxOpenTrades))) {
      ui.toast(t("botWizard.invalidInputs"), "warn");
      return false;
    }
    if (!selectedExchange) {
      ui.toast(t("botWizard.errExchangeRequired"), "warn");
      return false;
    }
    if (!selectedStrategy) {
      ui.toast(t("botWizard.errStrategyRequired"), "warn");
      return false;
    }
    if (pairs.size === 0) {
      ui.toast(t("botWizard.errPairsRequired"), "warn");
      return false;
    }
    if (!ack) {
      ui.toast(t("botWizard.errAckRequired"), "warn");
      return false;
    }
    return true;
  };

  /** 收集向导表单为 BotCreatePayload。仅在校验通过后调用。 */
  const buildPayload = (): BotCreatePayload => ({
    name: botName.trim(),
    exchangeAccountId: exchangeAccountId as number,
    strategyId: strategyId as number,
    tradeMode: mode,
    runMode: "dry_run",
    pairs: [...pairs],
    stakeCurrency,
    stakeAmount: parseNumber(stakeAmount),
    maxOpenTrades: parseNumber(maxOpenTrades),
    timeframe,
    stoploss,
    trailingStop,
    dailyLossLimit,
    maxDrawdownLimit,
    maxPosition,
    maxLeverage,
    riskConfig: {
      cooldown,
      newsFilter,
      volatilityFilter: volFilter,
      apiAutoHalt,
    },
    acknowledged: ack,
  });

  /** 最后一步提交：创建机器人 → 成功跳转，失败停留当前步。 */
  const submit = () => {
    if (submitting || created) return;
    if (!validate()) return;
    setSubmitting(true);
    createBot(buildPayload())
      .then((bot) => {
        if (!contentRef.current) return;
        setCreated(true);
        ui.toast(t("botWizard.createdToast"), "ok");
        navigate(`/bot-detail?id=${bot.id}`, { replace: true });
      })
      .catch((err: unknown) => {
        setSubmitting(false);
        ui.toast(err instanceof Error ? err.message : String(err), "danger");
      });
  };

  const onNext = () => {
    if (cur === 0 && !botName.trim()) return ui.toast(t("botWizard.invalidInputs"), "warn");
    if (cur === 0 && !selectedExchange) return ui.toast(t("botWizard.errExchangeRequired"), "warn");
    if (cur === 1 && !selectedStrategy) return ui.toast(t("botWizard.errStrategyRequired"), "warn");
    if (cur === 1 && selectedStrategy) {
      const period = selectedStrategy.timeframe.split("/")[0].trim();
      if (["5m", "15m", "1h", "4h", "1d"].includes(period)) setTimeframe(period);
    }
    if (cur === 2 && !pairs.size) return ui.toast(t("botWizard.errPairsRequired"), "warn");
    if (cur === 2 && (!Number.isFinite(Number(stakeAmount)) || !(Number(stakeAmount) > 0) || !(Number(maxOpenTrades) > 0) || !Number.isInteger(Number(maxOpenTrades))))
      return ui.toast(t("botWizard.invalidInputs"), "warn");
    if ((cur === 2 || cur === 3) && !validateLimits(cur)) return;
    if (isLast) {
      submit();
      return;
    }
    setCur((c) => Math.min(TOTAL - 1, c + 1));
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const onPrev = () => {
    setAck(false);
    setCur((c) => Math.max(0, c - 1));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const nextLabel = isLast
    ? created
      ? t("botWizard.created")
      : submitting
        ? t("botWizard.creating")
        : t("botWizard.createBot")
    : t("botWizard.next");

  // 复核摘要派生文案。
  const exchangeSummary = selectedExchange ? `${selectedExchange.name} / ${t(mode === "futures" ? "botWizard.futures" : "botWizard.spot")}` : "—";
  const pairsSummary = pairs.size ? [...pairs].join(" · ") : "—";

  return (
    <>
      <Topbar title={t("botWizard.title")} subtitle={t("botWizard.subtitle")} right={<TopbarRight live={false} />} />
      <div className="content pg-bot-wizard" ref={contentRef}>
        <div className="wiz" data-rise data-order={1}>
          {/* stepper */}
          <div className="wizard-steps">
            {STEP_LABEL_KEYS.map((labelKey, i) => (
              <div key={labelKey} aria-label={t(labelKey)} aria-current={i === cur ? "step" : undefined} className={`stp ${i === cur ? "active" : ""} ${i < cur ? "done" : ""}`.replace(/\s+/g, " ").trim()}>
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
                  <label htmlFor="bot-name">{t("botWizard.botName")}</label>
                  <input id="bot-name" maxLength={120} value={botName} onChange={(e) => setBotName(e.target.value)} />
                </div>
                <div className="fg">
                  <label htmlFor="bot-account">{t("botWizard.exchangeAccount")}</label>
                  <select id="bot-account"
                    value={exchangeAccountId ?? ""}
                    disabled={exchanges.loading || !!exchanges.error}
                    onChange={(e) => setExchangeAccountId(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">
                      {exchanges.loading
                        ? t("common.loading")
                        : exchanges.error
                          ? exchanges.error
                          : exchangeList.length === 0
                            ? t("botWizard.noExchanges")
                            : t("botWizard.selectExchangePlaceholder")}
                    </option>
                    {exchangeList.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name}
                      </option>
                    ))}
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
                <Badge variant="dry">{t("botWizard.modeDry")}</Badge>
                <span className="tiny muted"> {t("botWizard.liveNeeds")}</span>
              </div>
            </div>

            {/* STEP 2 */}
            <div className={`step ${cur === 1 ? "on" : ""}`}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{t("botWizard.strategyTitle")}</h3>
              <p className="tiny muted" style={{ marginBottom: 20 }}>
                {t("botWizard.strategyDesc")}
              </p>
              <div className="grid" style={{ gap: 10 }}>
                {strategies.loading && <div className="tiny muted">{t("common.loading")}</div>}
                {strategies.error && !strategies.loading && <div className="tiny neg">{strategies.error}</div>}
                {!strategies.loading && !strategies.error && strategyList.length === 0 && (
                  <div className="tiny muted">{t("botWizard.noStrategies")}</div>
                )}
                {!strategies.loading &&
                  !strategies.error &&
                  strategyList.map((s) => (
                    <OptCard key={s.id} selected={strategyId === s.id} onSelect={() => setStrategyId(s.id)}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {s.name}{" "}
                          <Badge variant={RISK_BADGE[s.risk]} height={20}>
                            {s.riskLabel}
                          </Badge>
                        </div>
                        <div className="tiny muted">
                          {[t(s.typeLabel), t(s.timeframe), s.backtestReturn].filter(Boolean).join(" · ")}
                        </div>
                      </div>
                    </OptCard>
                  ))}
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
                {[...PAIRS, ...extraPairs].map((p) => (
                  <button type="button" key={p} aria-pressed={pairs.has(p)} className={`pp ${pairs.has(p) ? "on" : ""}`.trim()} onClick={() => togglePair(p)}>
                    {p}
                  </button>
                ))}
                <input aria-label={t("botWizard.pairListLabel")} placeholder="SOL/USDT" value={customPair} maxLength={35}
                  onChange={(e) => setCustomPair(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") addPair(); }} />
                <button className="pp" type="button" disabled={!customPair.trim()} onClick={addPair}>{t("botWizard.addPair")}</button>
              </div>
              <div className="form-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                <div className="fg">
                  <label>{t("botWizard.stakeCurrency")}</label>
                  <select value={stakeCurrency} onChange={(e) => setStakeCurrency(e.target.value)}>
                    <option value="USDT">USDT</option>
                  </select>
                </div>
                <div className="fg">
                  <label>{t("botWizard.stakeAmount")}</label>
                  <input value={stakeAmount} onChange={(e) => setStakeAmount(e.target.value)} />
                </div>
                <div className="fg">
                  <label>{t("botWizard.maxOpenTrades")}</label>
                  <input value={maxOpenTrades} onChange={(e) => setMaxOpenTrades(e.target.value)} />
                </div>
                <div className="fg">
                  <label>{t("botWizard.timeframe")}</label>
                  <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
                    <option value="15m">15m</option>
                    <option value="5m">5m</option>
                    <option value="1h">1h</option>
                    <option value="4h">4h</option>
                    <option value="1d">1d</option>
                  </select>
                </div>
                <div className="fg">
                  <label htmlFor="limit-stoploss">{t("botWizard.stoploss")}</label>
                  <LimitInput field="stoploss" value={stoploss} change={setStoploss} />
                </div>
                <div className="fg">
                  <label htmlFor="limit-trailingStop">{t("botWizard.trailingStop")}</label>
                  <LimitInput field="trailingStop" value={trailingStop} change={setTrailingStop} />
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
                  <label htmlFor="limit-dailyLossLimit">{t("botWizard.dailyLossLabel")}</label>
                  <LimitInput field="dailyLossLimit" value={dailyLossLimit} change={setDailyLossLimit} />
                </div>
                <div className="fg">
                  <label htmlFor="limit-maxDrawdownLimit">{t("botWizard.maxDrawdownLabel")}</label>
                  <LimitInput field="maxDrawdownLimit" value={maxDrawdownLimit} change={setMaxDrawdownLimit} />
                </div>
                <div className="fg">
                  <label htmlFor="limit-maxPosition">{t("botWizard.maxPositionLabel")}</label>
                  <LimitInput field="maxPosition" value={maxPosition} change={setMaxPosition} />
                </div>
                <div className="fg">
                  <label htmlFor="limit-maxLeverage">{t("botWizard.maxLeverageLabel")}</label>
                  <LimitInput field="maxLeverage" value={maxLeverage} change={setMaxLeverage} />
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.cooldownLabel")}</div>
                    <div className="sr-d">{t("botWizard.cooldownDesc")}</div>
                  </div>
                  <Switch checked={cooldown} onChange={setCooldown} />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.newsFilter")}</div>
                    <div className="sr-d">{t("botWizard.newsFilterDesc")}</div>
                  </div>
                  <Switch checked={newsFilter} onChange={setNewsFilter} />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.volFilter")}</div>
                    <div className="sr-d">{t("botWizard.volFilterDesc")}</div>
                  </div>
                  <Switch checked={volFilter} onChange={setVolFilter} />
                </div>
                <div className="set-row">
                  <div className="sr-main">
                    <div className="sr-t">{t("botWizard.apiAutoHalt")}</div>
                    <div className="sr-d">{t("botWizard.apiAutoHaltDesc")}</div>
                  </div>
                  <Switch checked={apiAutoHalt} onChange={setApiAutoHalt} />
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
                  <span className="v">{exchangeSummary}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.runMode")}</span>
                  <span className="v" style={{ color: "#93C5FD" }}>
                    {t("botWizard.modeDry")}
                  </span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.strategyRow")}</span>
                  <span className="v">{selectedStrategy?.name ?? "—"}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("th.pair")}</span>
                  <span className="v">{pairsSummary}</span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.positionMax")}</span>
                  <span className="v mono">
                    {stakeAmount} {stakeCurrency} · {maxOpenTrades}
                  </span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.stopTrailing")}</span>
                  <span className="v mono">
                    {stoploss} · {trailingStop}
                  </span>
                </div>
                <div className="sum-row">
                  <span className="k">{t("botWizard.riskSummary")}</span>
                  <span className="v">{`${dailyLossLimit} · ${maxDrawdownLimit} · ${maxLeverage}`}</span>
                </div>
              </div>
              <div className={`ack ${ack ? "on" : ""}`} role="checkbox" tabIndex={0} aria-checked={ack}
                onKeyDown={(e) => { if (e.key === " ") { e.preventDefault(); setAck(!ack); } }}
                onClick={() => setAck((v) => !v)}>
                <span className="ack-box" />
                <div className="tiny" style={{ color: "var(--text-dim)", lineHeight: 1.6 }}>
                  {t("botWizard.ackPrefix")}{" "}
                  <b style={{ color: "#93C5FD" }}>{t("botWizard.modeDry")}</b>{" "}
                  {t("botWizard.ackSuffix")}
                </div>
              </div>
            </div>

            {/* footer */}
            <div className="wiz-foot">
              <button className="btn btn-ghost" style={{ visibility: cur === 0 ? "hidden" : "visible" }} disabled={submitting || created} onClick={onPrev}>
                <ArrowLeftIcon />
                {t("botWizard.prev")}
              </button>
              <div className="spacer" />
              <span className="tiny muted">
                {t("botWizard.step")} {cur + 1} / {TOTAL}
              </span>
              <button
                className={`btn ${!isLast || ack ? "btn-primary" : ""}`.trim()}
                style={{ opacity: nextDisabled ? 0.5 : 1, pointerEvents: nextDisabled || submitting || created ? "none" : "auto" }}
                disabled={nextDisabled || submitting || created}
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
