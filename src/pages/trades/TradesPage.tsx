import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { TRADES, TRADE_FILTERS, TRADE_BOTS, type TradeFilter, type TradeRow } from "@/pages/trades/data";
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

/** 顶栏右侧：Dry-run 标签 + 导出 CSV。 */
function TopbarActions() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        <span>{t("trades.modeDry")}</span>
      </span>
      <button className="btn btn-ghost btn-sm" onClick={() => ui.toast(t("trades.exportedToast"), "ok")}>
        {t("common.exportCsv")}
      </button>
    </>
  );
}

/** 单条交易记录行。 */
function TradeTableRow({ row }: { row: TradeRow }) {
  const t = useT();
  const pos = row.pnl >= 0;
  const open = row.status === "open";
  return (
    <tr className="row-hover">
      <td className="mono tiny">{row.time}</td>
      <td className="sym">{row.symbol}</td>
      <td className={row.side === "long" ? "pos" : "neg"}>{t(SIDE_LABELS[row.side])}</td>
      <td className="tiny muted">{row.bot}</td>
      <td className="mono">{row.open}</td>
      <td className={`mono ${row.close === "-" ? "muted" : ""}`.trim()}>{row.close}</td>
      <td className="mono">{row.qty}</td>
      <td className={`mono ${pos ? "pos" : "neg"}`}>
        {pos ? "+" : "-"}${Math.abs(row.pnl)} ({pos ? "+" : ""}
        {row.pnlPct}%)
      </td>
      <td className={`tiny ${open ? "" : "muted"}`.trim()}>{t(row.duration)}</td>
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

export function TradesPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);

  const t = useT();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TradeFilter>("all");
  const [bots, setBots] = useState<Set<string>>(() => new Set(TRADE_BOTS));

  const toggleBot = (name: string) => {
    setBots((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const rows = useMemo(() => {
    return TRADES.filter((t) => {
      const matchQuery = t.symbol.toLowerCase().includes(query.trim().toLowerCase());
      const matchBot = bots.has(t.bot);
      let matchFilter = true;
      if (filter === "open") matchFilter = t.status === "open";
      else if (filter === "closed") matchFilter = t.status === "closed";
      else if (filter === "profit") matchFilter = t.pnl >= 0;
      else if (filter === "loss") matchFilter = t.pnl < 0;
      return matchQuery && matchBot && matchFilter;
    });
  }, [query, filter, bots]);

  return (
    <>
      <Topbar
        title={t("trades.title")}
        subtitle={t("trades.subtitle")}
        right={<TopbarActions />}
      />
      <div className="content pg-trades" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("trades.kpiTotal")}</div>
            <div className="m-v">
              <CountUp value={312} />
            </div>
            <div className="m-d">{t("trades.kpiTotalDesc")}</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("trades.kpiWinRate")}</div>
            <div className="m-v">57.4%</div>
            <div className="m-d">{t("trades.kpiWinRateDesc")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("trades.kpiProfitFactor")}</div>
            <div className="m-v">1.92</div>
            <div className="m-d">{t("trades.kpiProfitFactorDesc")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("trades.kpiNetPnl")}</div>
            <div className="m-v pos">+$32,700</div>
            <div className="m-d">
              <span className="pos">+13.2%</span>
            </div>
          </div>
        </div>

        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input placeholder={t("trades.searchPair")} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="chips">
            {TRADE_FILTERS.map((f) => (
              <span
                key={f}
                className={`chip ${filter === f ? "on" : ""}`}
                role="button"
                onClick={() => setFilter(f)}
              >
                {t(TRADE_FILTER_LABELS[f])}
              </span>
            ))}
          </div>
          <div className="spacer" />
          <div className="chips" data-multi>
            {TRADE_BOTS.map((b) => (
              <span
                key={b}
                className={`chip ${bots.has(b) ? "on" : ""}`}
                role="button"
                onClick={() => toggleBot(b)}
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        <div className="panel card" data-rise data-order={4}>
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
              {rows.map((row, i) => (
                <TradeTableRow key={`${row.time}-${i}`} row={row} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
