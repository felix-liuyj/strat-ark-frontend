import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { getTradeOverview, cancelOrder, exportTrades } from "@/api/trades";
import type { OpenOrder, Trade, TradeStats } from "@/types/trades";
import type { BotRunMode } from "@/types/bots";
import { TRADE_FILTERS, type TradeFilter } from "@/pages/trades/data";
import "@/pages/trades/trades.css";

const TRADE_FILTER_LABELS: Record<TradeFilter, string> = {
  all: "trades.filterAll",
  open: "trades.filterOpen",
  closed: "trades.filterClosed",
  profit: "trades.filterProfit",
  loss: "trades.filterLoss",
};

const SIDE_LABELS = {
  long: "signals.side.long",
  short: "signals.side.short",
} as const;

/** 价格 / 数量等数值的千分位展示；空值（平仓价持仓中为 null）回退占位符。 */
function formatNumber(value: number | null, dec: number): string {
  if (value === null || Number.isNaN(value)) return "-";
  return value.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: 8 });
}

/** 触发浏览器下载导出的 CSV 文本。 */
function downloadCsv(filename: string, contentType: string, csv: string) {
  const blob = new Blob(["\uFEFF", csv], { type: contentType || "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "stratark-trades.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TopbarActions({ mode, disabled }: { mode: BotRunMode; disabled: boolean }) {
  const ui = useUI();
  const t = useT();
  const [exporting, setExporting] = useState(false);

  const onExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportTrades(mode);
      downloadCsv(result.filename, result.contentType, result.csv);
      ui.toast(t("trades.exportedToast"), "ok");
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <button className="btn btn-ghost btn-sm" onClick={onExport} disabled={disabled || exporting} aria-busy={exporting}>
        {t(exporting ? "common.loading" : "trades.export")}
      </button>
    </>
  );
}

/** KPI 指标卡，数据取自 /trades/stats。 */
function StatCards({ stats }: { stats: TradeStats | null }) {
  const t = useT();
  const netPositive = (stats?.netPnl ?? 0) >= 0;
  const amount = Math.abs(stats?.netPnl ?? 0);
  return (
    <div className="grid g-4" style={{ marginBottom: 18 }}>
      <div className="panel metric" data-rise data-order={1}>
        <div className="m-k">{t("trades.kpiTotal")}</div>
        <div className="m-v">{stats ? <CountUp value={stats.totalTrades} /> : "—"}</div>
        <div className="m-d">{t("trades.kpiTotalDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={1}>
        <div className="m-k">{t("trades.kpiWinRate")}</div>
        <div className="m-v">{stats?.totalTrades ? `${stats.winRate.toFixed(1)}%` : "—"}</div>
        <div className="m-d">{stats ? `${stats.winCount} W / ${stats.lossCount} L` : t("trades.kpiWinRateDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={2}>
        <div className="m-k">{t("trades.kpiProfitFactor")}</div>
        <div className="m-v">{stats?.profitFactor != null ? stats.profitFactor.toFixed(2) : "—"}</div>
        <div className="m-d">{t("trades.kpiProfitFactorDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={2}>
        <div className="m-k">{t("trades.kpiNetPnl")}</div>
        <div className={`m-v ${netPositive ? "pos" : "neg"}`}>
          {stats ? `${netPositive ? "+" : "-"}$${amount.toLocaleString("en-US", { notation: amount >= 100000 ? "compact" : "standard", maximumSignificantDigits: 5 })}` : "—"}
        </div>
        <div className="m-d">{stats?.netPnlPct != null ? `${stats.netPnlPct.toFixed(1)}%` : t("trades.kpiTotalDesc")}</div>
      </div>
    </div>
  );
}

/** 单条交易记录行。 */
function TradeTableRow({ row }: { row: Trade }) {
  const t = useT();
  const pos = row.pnl >= 0;
  const open = row.status === "open";
  return (
    <tr className="row-hover">
      <td className="mono tiny">{new Date(row.openedAt).toLocaleString()}</td>
      <td className="sym">{row.symbol}</td>
      <td className={row.side === "long" ? "pos" : "neg"}>{t(SIDE_LABELS[row.side])}</td>
      <td className="tiny muted">{row.botName} · {t(row.runMode === "live" ? "trades.modeLive" : "trades.modeDry")}</td>
      <td className="mono">{formatNumber(row.openPrice, 0)}</td>
      <td className={`mono ${row.closePrice === null ? "muted" : ""}`.trim()}>{formatNumber(row.closePrice, 0)}</td>
      <td className="mono">{formatNumber(row.quantity, 2)}</td>
      <td className={`mono ${pos ? "pos" : "neg"}`}>
        {pos ? "+" : "-"}${formatNumber(Math.abs(row.pnl), 2)} ({pos ? "+" : ""}
        {row.pnlPct}%)
      </td>
      <td className={`tiny ${open ? "" : "muted"}`.trim()}>{open ? t("trades.holding") : row.duration}</td>
      <td>
        {open ? (
          <Badge variant="run" height={22}>
            {t("trades.statusOpen")}
          </Badge>
        ) : (
          <span className="badge badge-neutral" style={{ height: 22 }}>
            {t("trades.statusClosed")}
          </span>
        )}
      </td>
    </tr>
  );
}

function OrderPanel({ orders, requiresTotp, locked, refresh }: {
  orders: OpenOrder[];
  requiresTotp: boolean;
  locked: boolean;
  refresh: () => void;
}) {
  const ui = useUI();
  const t = useT();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const showCancel = (order: OpenOrder) => {
    let totpCode: string | undefined;
    const mode = t(order.runMode === "live" ? "trades.modeLive" : "trades.modeDry");
    ui.modal({
      title: t("trades.cancelTitle"), tone: "warn",
      subtitle: [mode, order.botName, order.symbol, t(`trades.${order.action}`)].join(" · "),
      content: <>
        <p>{t("trades.limit")} {order.price} · {t("th.size")} {order.quantity} · {t("trades.filled")} {order.filledPct}%</p>
        {requiresTotp && <label>{t("risk.code")}
          <input autoComplete="one-time-code" inputMode="numeric" maxLength={6}
            onChange={(e) => { totpCode = e.target.value.trim(); }} />
        </label>}
      </>,
      buttons: [{ label: t("common.cancel") }, {
        label: t("trades.cancel"), danger: true, onClick: async () => {
          if (requiresTotp && !/^\d{6}$/.test(totpCode ?? "")) {
            ui.toast(t("risk.code"), "danger");
            return false;
          }
          setPending(true);
          setNotice("");
          try {
            await cancelOrder(order.orderRef, { confirmed: true, totpCode });
            ui.toast(t("trades.cancelled"), "ok");
          } catch (err) {
            const reason = err instanceof Error && err.name === "Error" ? err.message : "";
            setNotice([reason, t("trades.verifyOrder")].filter(Boolean).join(" · "));
          } finally {
            refresh();
            setPending(false);
          }
        },
      }],
    });
  };
  return (
    <section className="panel card trade-orders">
      <h3>{t("trades.orders")} ({orders.length})</h3>
      {notice && <p role="alert" className="neg">{notice}</p>}
      {orders.map((order) => (
        <div className="trade-order" key={order.orderRef}>
          <div>
            <strong>{order.symbol} · {t(`trades.${order.action}`)} · {t(`trades.${order.orderType}`)}</strong>
            <div className="tiny muted">{order.botName} · {t(order.runMode === "live" ? "trades.modeLive" : "trades.modeDry")}</div>
          </div>
          <div className="mono">{order.quantity} × {order.price} · {t("trades.filled")} {order.filledPct}%</div>
          {order.cancelable ? <button className="btn btn-ghost btn-sm" disabled={pending || locked}
            onClick={() => showCancel(order)}>{t("trades.cancel")}</button>
            : <span className="tiny muted">{t("trades.readOnly")}</span>}
        </div>
      ))}
    </section>
  );
}

function matches(row: Trade, filter: TradeFilter) {
  if (filter === "profit") return row.pnl > 0;
  if (filter === "loss") return row.pnl < 0;
  return filter === "all" || row.status === filter;
}

export function TradesPage() {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "live" ? "live" : "dry_run";
  return <ModeTrades key={mode} mode={mode} change={(next) => setParams({ mode: next })} />;
}

function ModeTrades({ mode, change }: { mode: BotRunMode; change: (mode: BotRunMode) => void }) {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TradeFilter>("all");
  const [hidden, setHidden] = useState(new Set<string>());
  const [limit, setLimit] = useState(50);
  const { data, loading, error, refetch } = useApi(() => getTradeOverview(mode), [mode]);
  const botNames = useMemo(() => Array.from(new Set(data?.trades.map((row) => row.botName))), [data]);
  const rows = useMemo(() => {
    const search = query.trim().toLowerCase();
    return data?.trades.filter((row) => !hidden.has(row.botName) && matches(row, filter)
      && row.symbol.toLowerCase().includes(search));
  }, [data, query, filter, hidden]);
  const toggleBot = (name: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
    setLimit(50);
  };

  return (
    <>
      <Topbar title={t("trades.title")} subtitle={t("trades.subtitle")}
        right={<TopbarActions mode={mode} disabled={!data || loading || !!error || !data.stats.totalTrades} />} />
      <div className="content pg-trades" ref={contentRef}>
        <div className="trade-modes">
          {(["dry_run", "live"] as const).map((kind) => (
            <button key={kind} className={mode === kind ? "btn btn-primary btn-sm" : "btn btn-ghost btn-sm"}
              aria-pressed={mode === kind} onClick={() => { if (mode !== kind) change(kind); }}>
              {t(kind === "live" ? "trades.modeLive" : "trades.modeDry")}
            </button>
          ))}
          <button className="btn btn-ghost btn-sm" disabled={loading} aria-busy={loading} onClick={refetch}>
            {t(loading ? "common.loading" : "trades.reload")}
          </button>
        </div>
        {error && <p role="alert" className="neg">{error}</p>}
        <StatCards stats={error ? null : data?.stats ?? null} />
        {data && !error && <OrderPanel orders={data.orders} requiresTotp={data.requiresTotp}
          locked={loading} refresh={refetch} />}

        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input aria-label={t("trades.searchPair")} placeholder={t("trades.searchPair")} value={query} onChange={(e) => { setQuery(e.target.value); setLimit(50); }} />
          </div>
          <div className="chips">
            {TRADE_FILTERS.map((f) => (
              <button
                key={f}
                className={`chip ${filter === f ? "on" : ""}`}
                aria-pressed={filter === f}
                onClick={() => { setFilter(f); setLimit(50); }}
              >
                {t(TRADE_FILTER_LABELS[f])}
              </button>
            ))}
          </div>
          <div className="spacer" />
          {botNames.length > 0 && (
            <div className="chips" data-multi>
              {botNames.map((b) => (
                <button
                  key={b}
                  className={`chip ${!hidden.has(b) ? "on" : ""}`}
                  aria-pressed={!hidden.has(b)}
                  onClick={() => toggleBot(b)}
                >
                  {b}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="panel card trade-table" data-rise data-order={4}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("th.time")}</th>
                <th>{t("th.pair")}</th>
                <th>{t("th.side")}</th>
                <th>{t("trades.thBot")}</th>
                <th className="mono">{t("trades.thOpen")}</th>
                <th className="mono">{t("trades.thClose")}</th>
                <th className="mono">{t("th.size")}</th>
                <th className="mono">{t("th.pnl")}</th>
                <th>{t("th.duration")}</th>
                <th>{t("th.status")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && !data && (
                <tr>
                  <td colSpan={10} className="muted" style={{ textAlign: "center", padding: "26px 0" }}>
                    {t("common.loading")}
                  </td>
                </tr>
              )}
              {error && !loading && (
                <tr>
                  <td colSpan={10} className="neg" style={{ textAlign: "center", padding: "26px 0" }}>
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && rows && rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="muted" style={{ textAlign: "center", padding: "26px 0" }}>
                    {t("common.empty")}
                  </td>
                </tr>
              )}
              {!error && rows?.slice(0, limit).map((row) => <TradeTableRow key={row.tradeRef} row={row} />)}
            </tbody>
          </table>
          {!error && rows && rows.length > limit && <button className="btn btn-sm" onClick={() => setLimit(limit + 50)}>{t("trades.more")}</button>}
        </div>
      </div>
    </>
  );
}
