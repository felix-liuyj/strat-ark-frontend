import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import { useUI } from "@/ui/UIProvider";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { DrawChart } from "@/pages/backtest/DrawChart";
import { dailyCellColor, equityPaths, pairMaxAbs, seriesPath } from "@/pages/backtest/data";
import { createBacktest, getBacktest, listBacktests, runBacktestAiReview } from "@/api/backtest";
import { listStrategies } from "@/api/strategy";
import type {
  BacktestCreatePayload,
  BacktestDetail,
  BacktestStatus,
  BacktestTask,
} from "@/types/backtest";
import type { StrategyListItem } from "@/types/strategy";
import "@/pages/backtest/backtest.css";

type Translate = (key: string) => string;

/** 任务状态 → 徽标外观（completed=run / queued|running=dry / failed=neutral）。 */
function statusVariant(status: BacktestStatus): BadgeVariant {
  if (status === "completed") return "run";
  if (status === "failed") return "neutral";
  return "dry";
}

/** 百分比格式化：带正负号，保留一位小数；空值回退 "-"。 */
function pct(value: number | null | undefined): string {
  if (value == null) return "-";
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

/** 比率格式化（夏普/盈亏比等）：两位小数；空值回退 "-"。 */
function ratio(value: number | null | undefined): string {
  return value == null ? "-" : value.toFixed(2);
}

/** Dry-run 模式标签（顶栏右侧）。 */
function ModePill() {
  const t = useT();
  return (
    <span className="mode-pill mode-dry">
      <span className="dot" />
      <span>{t("backtest.modeDry")}</span>
    </span>
  );
}

/** 新建回测表单草稿。 */
interface BacktestFormDraft {
  strategyId: number | null;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  initialCapital: string;
  fee: string;
  slippage: string;
}

function utcDate(daysAgo: number) {
  return new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
}

function emptyDraft(): BacktestFormDraft {
  return {
    strategyId: null,
    symbol: "BTC/USDT",
    timeframe: "1h",
    startDate: utcDate(30),
    endDate: utcDate(1),
    initialCapital: "10000",
    fee: "0.04",
    slippage: "0.05",
  };
}

function draftToPayload(draft: BacktestFormDraft, options: StrategyListItem[]): BacktestCreatePayload | null {
  if (draft.strategyId == null) return null;
  const strategy = options.find((item) => item.id === draft.strategyId);
  if (!strategy) return null;
  const capital = Number(draft.initialCapital);
  const fee = Number(draft.fee);
  const slippage = Number(draft.slippage);
  return {
    strategyId: draft.strategyId,
    strategyName: strategy.name,
    symbol: draft.symbol.trim().toUpperCase(),
    timeframe: draft.timeframe,
    startDate: draft.startDate,
    endDate: draft.endDate,
    initialBalance: Number.isFinite(capital) ? capital : undefined,
    feeRate: Number.isFinite(fee) ? fee / 100 : undefined,
    slippageRate: Number.isFinite(slippage) ? slippage / 100 : undefined,
  };
}

/** 新建回测表单：策略下拉取自 listStrategies；提交成功后回调刷新列表并定位详情。 */
function NewBacktestForm({ onCreated, refresh }: { onCreated: (detail: BacktestDetail) => void; refresh: () => void }) {
  const t = useT();
  const ui = useUI();
  const [params] = useSearchParams();
  const { data: strategies, error, loading, refetch } = useApi<StrategyListItem[]>(listStrategies, []);
  const [draft, setDraft] = useState(emptyDraft);
  const [busy, setBusy] = useState(false);
  const mounted = useRef(false);
  const options = (strategies ?? []).filter((item) => item.runnable !== false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const choose = (strategy?: StrategyListItem) => {
    const timeframe = strategy?.timeframe.split("/")[0].trim();
    const symbol = strategy?.market.toUpperCase().match(/\b[A-Z0-9]+\/USDT\b/)?.[0];
    setDraft((prev) => ({
      ...prev, strategyId: strategy?.id ?? null, symbol: symbol ?? prev.symbol,
      timeframe: timeframe && ["5m", "15m", "1h", "4h", "1d"].includes(timeframe) ? timeframe : prev.timeframe,
    }));
  };
  const preferred = params.get("strategyId");
  useEffect(() => {
    if (strategies) choose(strategies.find((item) => item.runnable !== false && (!preferred || item.id === Number(preferred))));
  }, [preferred, strategies]);

  const submit = async () => {
    if (busy) return;
    const payload = draftToPayload(draft, options);
    if (!payload) return ui.toast(t("backtest.strategyRequired"), "warn");
    if (!/^[A-Z0-9]{1,30}\/USDT$/.test(payload.symbol) || !payload.startDate ||
      payload.startDate > payload.endDate || payload.endDate >= utcDate(0)) {
      return ui.toast(t("backtest.formError"), "warn");
    }
    const { initialBalance, feeRate, slippageRate } = payload;
    if (!draft.fee.trim() || !draft.slippage.trim() || initialBalance == null || initialBalance <= 0 ||
      feeRate == null || feeRate < 0 || slippageRate == null || slippageRate < 0 || feeRate + slippageRate >= 1) {
      return ui.toast(t("backtest.costError"), "warn");
    }
    setBusy(true);
    try {
      const detail = await createBacktest(payload);
      if (!mounted.current) return;
      if (detail.task.status === "completed") ui.toast(t("backtest.submittedToast"), "ok");
      onCreated(detail);
    } catch (err) {
      if (!mounted.current) return;
      ui.toast(err instanceof Error && !(err instanceof DOMException) && !(err instanceof TypeError)
        ? err.message : t("backtest.unconfirmed"), "danger");
      refresh();
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  return (
    <div className="panel card" data-rise data-order={1} style={{ marginBottom: 18 }}>
      <div className="card-head">
        <h3>{t("backtest.newBacktest")}</h3>
      </div>
      {error && <button className="btn btn-ghost" onClick={refetch}>{t("a11y.refresh")} · {error}</button>}
      <div className="form-grid" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <div className="fg">
          <label>{t("backtest.formStrategy")}</label>
          <select
            aria-label={t("backtest.formStrategy")} value={draft.strategyId ?? ""}
            onChange={(e) => choose(options.find((item) => item.id === Number(e.target.value)))}
          >
            {!draft.strategyId && <option value="">{t(loading ? "common.loading" : options.length ? "backtest.strategyRequired" : "backtest.noStrategies")}</option>}
            {options.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="fg">
          <label>{t("backtest.formSymbol")}</label>
          <input aria-label={t("backtest.formSymbol")} list="bt-symbols" value={draft.symbol}
            onChange={(e) => setDraft({ ...draft, symbol: e.target.value.toUpperCase() })} />
          <datalist id="bt-symbols">
            {["BTC/USDT", "ETH/USDT", "SOL/USDT"].map((pair) => <option key={pair} value={pair} />)}
          </datalist>
        </div>
        <div className="fg">
          <label>{t("backtest.formTimeframe")}</label>
          <select
            aria-label={t("backtest.formTimeframe")} value={draft.timeframe}
            onChange={(e) => setDraft({ ...draft, timeframe: e.target.value })}
          >
            <option>1h</option>
            <option>5m</option>
            <option>15m</option>
            <option>4h</option>
            <option>1d</option>
          </select>
        </div>
        <div className="fg">
          <label>{t("backtest.startDate")}</label>
          <input
            type="date"
            aria-label={t("backtest.startDate")} value={draft.startDate} max={utcDate(1)}
            onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
          />
        </div>
        <div className="fg">
          <label>{t("backtest.endDate")}</label>
          <input
            type="date"
            aria-label={t("backtest.endDate")} value={draft.endDate} max={utcDate(1)}
            onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
          />
        </div>
        <div className="fg">
          <label>{t("backtest.formBalance")}</label>
          <input
            aria-label={t("backtest.formBalance")} value={draft.initialCapital} type="number" min="0" step="any"
            onChange={(e) => setDraft({ ...draft, initialCapital: e.target.value })}
          />
        </div>
        <div className="fg">
          <label>{t("backtest.formFee")}</label>
          <input
            aria-label={t("backtest.formFee")} value={draft.fee} type="number" min="0" step="any"
            onChange={(e) => setDraft({ ...draft, fee: e.target.value })}
          />
        </div>
        <div className="fg">
          <label>{t("backtest.formSlippage")}</label>
          <input
            aria-label={t("backtest.formSlippage")} value={draft.slippage} type="number" min="0" step="any"
            onChange={(e) => setDraft({ ...draft, slippage: e.target.value })}
          />
        </div>
        <div className="fg" style={{ justifyContent: "flex-end" }}>
          <button className="btn btn-primary" disabled={busy || loading || !draft.strategyId} aria-busy={busy} onClick={submit}>
            <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M5 3l14 9-14 9z" />
            </svg>
            {t(busy ? "backtest.status.running" : "backtest.runBacktest")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 回测任务列表表格：点击行选中以查看结果。 */
function TaskList({
  tasks,
  selectedId,
  onSelect,
  t,
}: {
  tasks: BacktestTask[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  t: Translate;
}) {
  return (
    <div className="panel card" data-rise data-order={2} style={{ marginBottom: 18 }}>
      <div className="card-head">
        <h3>{t("backtest.recentTasks")}</h3>
        <span className="tiny muted">{t("backtest.selectTask")}</span>
      </div>
      <div style={{ overflowX: "auto" }}><table className="tbl">
        <thead>
          <tr>
            <th>{t("backtest.thStrategy")}</th>
            <th>{t("th.pair")}</th>
            <th>{t("backtest.thTimeframe")}</th>
            <th>{t("backtest.thRange")}</th>
            <th>{t("th.status")}</th>
            <th className="mono">{t("backtest.thReturn")}</th>
            <th className="mono">{t("backtest.thDrawdown")}</th>
            <th className="mono">{t("backtest.mSharpeRatio")}</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length === 0 && (
            <tr>
              <td colSpan={8} className="muted" style={{ textAlign: "center", padding: 18 }}>
                {t("common.empty")}
              </td>
            </tr>
          )}
          {tasks.map((task) => {
            const selected = task.id === selectedId;
            return (
              <tr
                key={task.id}
                className={`row-hover${selected ? " sel-row" : ""}`}
                style={{ cursor: "pointer", background: selected ? "rgba(94,234,212,.05)" : undefined }}
                tabIndex={0} aria-selected={selected}
                onKeyDown={(e) => { if (e.key === "Enter") onSelect(task.id); }}
                onClick={() => onSelect(task.id)}
              >
                <td className="sym">{task.strategyName}{task.engine === "baseline" && <div className="tiny muted">{t("backtest.baseline")}</div>}</td>
                <td>{task.symbol}</td>
                <td>{task.timeframe}</td>
                <td className="tiny">
                  {task.startDate} - {task.endDate}
                </td>
                <td>
                  <Badge variant={statusVariant(task.status)} height={22}>
                    {t(`backtest.status.${task.status}`)}
                  </Badge>
                </td>
                <td className={`mono${task.totalReturn != null && task.totalReturn >= 0 ? " pos" : ""}`}>
                  {pct(task.totalReturn)}
                </td>
                <td className="mono">{pct(task.maxDrawdown)}</td>
                <td className="mono">{ratio(task.sharpe)}</td>
              </tr>
            );
          })}
        </tbody>
      </table></div>
    </div>
  );
}

/** 绩效指标网格（11 项，空 metrics 时由父层不渲染）。 */
function MetricsGrid({ detail, t }: { detail: BacktestDetail; t: Translate }) {
  const m = detail.metrics;
  if (!m) return null;
  return (
    <div className="panel card" data-rise data-order={4} style={{ marginBottom: 18 }}>
      <div className="card-head">
        <h3>{t("backtest.perfMetrics")}</h3>
      </div>
      <div className="bt-metrics">
        <div className="bt-m">
          <div className="k">{t("backtest.mTotalReturn")}</div>
          <div className={`v${m.totalReturn >= 0 ? " pos" : ""}`}>{pct(m.totalReturn)}</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mCagr")}</div>
          <div className={`v${m.cagr >= 0 ? " pos" : ""}`}>{pct(m.cagr)}</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mMaxDrawdown")}</div>
          <div className="v" style={{ color: "var(--warn)" }}>
            {pct(m.maxDrawdown)}
          </div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mSharpeRatio")}</div>
          <div className="v">{ratio(m.sharpe)}</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mWinRate")}</div>
          <div className="v">{m.winRate.toFixed(1)}%</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mProfitFactor")}</div>
          <div className="v">{ratio(m.profitFactor)}</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mAvgDuration")}</div>
          <div className="v">{m.avgDurationHours.toFixed(1)}h</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mTrades")}</div>
          <div className="v">{m.trades}</div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mBestPair")}</div>
          <div className="v" style={{ fontSize: 16 }}>
            {m.bestPair || "-"}
          </div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mWorstPair")}</div>
          <div className="v" style={{ fontSize: 16 }}>
            {m.worstPair || "-"}
          </div>
        </div>
        <div className="bt-m">
          <div className="k">{t("backtest.mFinalBalance")}</div>
          <div className="v">{Math.round(m.finalBalance).toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}

/** 权益曲线 + 回撤曲线（由真实 series 生成 path；无序列时不渲染图）。 */
function EquityPanel({ detail, t }: { detail: BacktestDetail; t: Translate }) {
  const series = detail.series;
  const equity = series ? equityPaths(series.equityCurve, 720, 220) : { lineD: "", areaD: "" };
  const drawdownLine = series ? seriesPath(series.drawdownCurve, 720, 4, 60) : "";
  const drawdownArea = drawdownLine ? `${drawdownLine} L720,0 L0,0 Z` : "";
  const title = `${t("backtest.resultTitle")} · ${detail.task.strategyName} · ${detail.task.symbol}`;
  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="card-head">
        <h3>{title}</h3>
      </div>
      {equity.lineD ? (
        <DrawChart
          viewBox="0 0 720 220"
          height={210}
          gradId="bf"
          gradStops={[
            { offset: "0", color: "#5EEAD4", opacity: ".24" },
            { offset: "1", color: "#5EEAD4", opacity: "0" },
          ]}
          gridY={[55, 110, 165]}
          gridX2={720}
          areaD={equity.areaD}
          lineD={equity.lineD}
          lineColor="#5EEAD4"
          lineWidth={2.5}
        />
      ) : (
        <div className="panel-pad muted tiny">{t("common.empty")}</div>
      )}
      {drawdownLine && (
        <>
          <div className="divider" style={{ margin: "6px 0 12px" }} />
          <DrawChart
            viewBox="0 0 720 70"
            height={60}
            gradId="bdf"
            gradStops={[
              { offset: "0", color: "#F59E0B", opacity: "0" },
              { offset: "1", color: "#F59E0B", opacity: ".22" },
            ]}
            areaD={drawdownArea}
            lineD={drawdownLine}
            lineColor="#F59E0B"
            lineWidth={2}
          />
        </>
      )}
    </div>
  );
}

/** AI 复盘面板：无结论时给运行按钮；有结论时展示判定/优劣/建议/摘要/Agent 列表。 */
function AiReviewPanel({
  detail,
  reviewing,
  onRun,
  t,
}: {
  detail: BacktestDetail;
  reviewing: boolean;
  onRun: () => void;
  t: Translate;
}) {
  const review = detail.aiReview;
  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="card-head">
        <h3>{t("backtest.aiReview")}</h3>
        <Badge variant="dry" height={22}>
          TradingAgents
        </Badge>
      </div>
      {!review && (
        <div style={{ padding: "10px 0 4px" }}>
          <p style={{ fontSize: "13.5px", color: "var(--text-dim)", lineHeight: 1.7, marginBottom: 14 }}>
            {t("backtest.aiNotReady")}
          </p>
          <button className="btn btn-primary btn-sm" onClick={onRun} disabled={reviewing}>
            <svg width="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {reviewing ? t("backtest.aiReviewing") : t("backtest.runAiReview")}
          </button>
        </div>
      )}
      {review && (
        <>
          <p style={{ fontSize: "13.5px", color: "var(--text-dim)", lineHeight: 1.7 }}>{review.summary}</p>
          <div className="kv">
            <span className="k">{t("backtest.strengths")}</span>
            <span className="v pos">{review.strength}</span>
          </div>
          <div className="kv">
            <span className="k">{t("backtest.weaknesses")}</span>
            <span className="v" style={{ color: "var(--warn)" }}>
              {review.weakness}
            </span>
          </div>
          <div className="kv">
            <span className="k">{t("backtest.suggestion")}</span>
            <span className="v" style={{ color: "var(--brand)" }}>
              {review.suggestion}
            </span>
          </div>
          <div
            style={{
              marginTop: 14,
              padding: "13px 15px",
              border: "1px solid rgba(94,234,212,.22)",
              borderRadius: 10,
              background: "rgba(94,234,212,.05)",
              fontSize: "12.5px",
              color: "var(--text-dim)",
              lineHeight: 1.6,
            }}
          >
            {review.verdict}
          </div>
          {review.agents.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ fontSize: 13, marginBottom: 8 }}>{t("backtest.agentOpinions")}</h4>
              {review.agents.map((agent) => (
                <div className="kv" key={`${agent.role}-${agent.name}`}>
                  <span className="k">
                    {agent.name} · {agent.stance}
                  </span>
                  <span className="v tiny muted" style={{ textAlign: "right" }}>
                    {agent.summary}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** 每日收益热力图 + 交易对收益条形图（均由真实 series 驱动）。 */
function BreakdownGrid({ detail, t }: { detail: BacktestDetail; t: Translate }) {
  const series = detail.series;
  const daily = series?.dailyReturns.slice(-60) ?? [];
  const pairs = series?.pairReturns ?? [];
  const maxAbs = pairMaxAbs(pairs.map((p) => p.value));
  return (
    <div className="grid" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
      <div className="panel card" data-rise data-order={5}>
        <div className="card-head">
          <h3>{t("backtest.dailyReturns")}</h3>
          {daily.length === 60 && <span className="tiny muted">{t("backtest.last60")}</span>}
        </div>
        {daily.length === 0 ? (
          <div className="panel-pad muted tiny">{t("common.empty")}</div>
        ) : (
          <div className="dret">
            {daily.map((c) => (
              <i key={c.day} style={{ background: dailyCellColor(c.value) }} title={`${c.value.toFixed(2)}%`} />
            ))}
          </div>
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 14,
            fontSize: "11.5px",
            color: "var(--text-mut)",
          }}
        >
          <span>{t("backtest.loss")}</span>
          <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(239,68,68,.4)" }} />
          <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(148,163,184,.12)" }} />
          <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(34,197,94,.45)" }} />
          <span>{t("backtest.profit")}</span>
        </div>
      </div>
      <div className="panel card" data-rise data-order={5}>
        <div className="card-head">
          <h3>{t("backtest.pairBreakdown")}</h3>
        </div>
        {pairs.length === 0 ? (
          <div className="panel-pad muted tiny">{t("common.empty")}</div>
        ) : (
          <div>
            {pairs.map((p) => {
              const width = (Math.abs(p.value) / maxAbs) * 50;
              const col = p.value >= 0 ? "var(--success)" : "var(--danger)";
              const left = p.value >= 0 ? "50%" : `${50 - width}%`;
              return (
                <div className="pair-bar" key={p.name}>
                  <span className="pn">{p.name}</span>
                  <span className="track">
                    <i style={{ left, width: `${width}%`, background: col }} />
                    <span style={{ position: "absolute", left: "50%", top: -3, bottom: -3, width: 1, background: "var(--line)" }} />
                  </span>
                  <span className={`pv ${p.value >= 0 ? "pos" : "neg"}`}>
                    {p.value >= 0 ? "+" : ""}
                    {p.value}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/** 选中任务的结果详情：拉取 getBacktest，持本地 detail 以便 AI 复盘原地替换。 */
function ResultsSection({ taskId, t }: { taskId: number; t: Translate }) {
  const ui = useUI();
  const { data, loading, error } = useApi<BacktestDetail>(() => getBacktest(taskId), [taskId]);
  const [detail, setDetail] = useState<BacktestDetail | null>(null);
  const [reviewing, setReviewing] = useState(false);

  // 每次重新拉取到详情时同步到本地态（覆盖上一个任务的 AI 复盘结果）。
  useEffect(() => {
    setDetail(data);
  }, [data]);

  const runReview = () => {
    if (reviewing) return;
    setReviewing(true);
    runBacktestAiReview(taskId)
      .then((next) => {
        setDetail(next);
        ui.toast(t("backtest.aiReviewDoneToast"), "ok");
      })
      .catch((err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger"))
      .finally(() => setReviewing(false));
  };

  if (loading) return <div className="panel panel-pad" style={{ marginBottom: 18 }}>{t("common.loading")}</div>;
  if (error) return <div className="panel panel-pad neg" style={{ marginBottom: 18 }}>{error}</div>;
  if (!detail) return <div className="panel panel-pad muted" style={{ marginBottom: 18 }}>{t("common.empty")}</div>;

  if (detail.task.status !== "completed") {
    return <div role="status" className="panel panel-pad">{t(`backtest.status.${detail.task.status}`)}</div>;
  }
  const baseline = detail.task.engine !== "freqtrade";
  return (
    <>
      {baseline && <div role="status" className="panel panel-pad">{t("backtest.baseline")}</div>}
      <div className="grid" style={{ gridTemplateColumns: baseline ? "1fr" : "1.6fr 1fr", marginBottom: 18 }}>
        <EquityPanel detail={detail} t={t} />
        {!baseline && <AiReviewPanel detail={detail} reviewing={reviewing} onRun={runReview} t={t} />}
      </div>
      <MetricsGrid detail={detail} t={t} />
      <BreakdownGrid detail={detail} t={t} />
    </>
  );
}

/** 回测中心：新建回测、任务列表、结果详情（权益/AI 复盘/指标/热力图），数据取自 /backtests。 */
export function BacktestPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const { data, loading, error, refetch } = useApi<BacktestTask[]>(() => listBacktests(), []);
  const tasks = data ?? [];
  const [params, setParams] = useSearchParams();
  const selectedId = Number(params.get("taskId")) || tasks[0]?.id || null;
  const selected = tasks.find((task) => task.id === selectedId);
  const setSelectedId = (id: number) => {
    const next = new URLSearchParams(window.location.search);
    next.set("taskId", String(id));
    setParams(next);
  };
  useEffect(() => {
    if (loading || error || !tasks.some((item) => ["running", "queued"].includes(item.status))) return;
    const timer = window.setTimeout(refetch, 5000);
    return () => window.clearTimeout(timer);
  }, [tasks, loading, error, refetch]);

  const onCreated = (detail: BacktestDetail) => {
    refetch();
    setSelectedId(detail.task.id);
  };

  return (
    <>
      <Topbar title={t("backtest.title")} subtitle={t("backtest.subtitle")} right={<ModePill />} />
      <div className="content pg-backtest" ref={contentRef}>
        <NewBacktestForm onCreated={onCreated} refresh={refetch} />

        {loading && !data && <div className="panel panel-pad" style={{ marginBottom: 18 }}>{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg" style={{ marginBottom: 18 }}>{error} <button className="btn btn-ghost" onClick={refetch}>{t("a11y.refresh")}</button></div>}
        {data && (
          <TaskList tasks={tasks} selectedId={selectedId} onSelect={setSelectedId} t={t} />
        )}

        {selectedId != null && <ResultsSection key={`${selectedId}-${selected?.status ?? "completed"}`} taskId={selectedId} t={t} />}
        {!loading && !error && selectedId == null && (
          <div className="panel panel-pad muted" data-rise data-order={3} style={{ marginBottom: 18, textAlign: "center" }}>
            {t("backtest.selectTaskHint")}
          </div>
        )}

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={6}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">{t("backtest.riskNote")}</p>
        </div>
      </div>
    </>
  );
}
