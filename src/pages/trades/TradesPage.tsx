import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { getTradeStats, listTrades, exportTrades } from "@/api/trades";
import { listBots } from "@/api/bots";
import type { Trade, TradeStats, TradeStatusFilter } from "@/types/trades";
import type { BotListItem } from "@/types/bots";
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
  return value.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

/** 触发浏览器下载导出的 CSV 文本。 */
function downloadCsv(filename: string, contentType: string, csv: string) {
  const blob = new Blob([csv], { type: contentType || "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "stratark-trades.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** 顶栏右侧：Dry-run 标签 + 导出 CSV（拉取 /trades/export 后 Blob 下载）。 */
function TopbarActions() {
  const ui = useUI();
  const t = useT();
  const [exporting, setExporting] = useState(false);

  const onExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportTrades();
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
      <span className="mode-pill mode-dry">
        <span className="dot" />
        <span>{t("trades.modeDry")}</span>
      </span>
      <button className="btn btn-ghost btn-sm" onClick={onExport} disabled={exporting}>
        {t("common.exportCsv")}
      </button>
    </>
  );
}

/** KPI 指标卡，数据取自 /trades/stats。 */
function StatCards({ stats }: { stats: TradeStats | null }) {
  const t = useT();
  const netPositive = (stats?.netPnl ?? 0) >= 0;
  const pctPositive = (stats?.netPnlPct ?? 0) >= 0;
  return (
    <div className="grid g-4" style={{ marginBottom: 18 }}>
      <div className="panel metric" data-rise data-order={1}>
        <div className="m-k">{t("trades.kpiTotal")}</div>
        <div className="m-v">{stats ? <CountUp value={stats.totalTrades} /> : "—"}</div>
        <div className="m-d">{stats?.window ?? t("trades.kpiTotalDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={1}>
        <div className="m-k">{t("trades.kpiWinRate")}</div>
        <div className="m-v">{stats ? `${stats.winRate.toFixed(1)}%` : "—"}</div>
        <div className="m-d">{stats ? `${stats.winCount} W / ${stats.lossCount} L` : t("trades.kpiWinRateDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={2}>
        <div className="m-k">{t("trades.kpiProfitFactor")}</div>
        <div className="m-v">{stats ? stats.profitFactor.toFixed(2) : "—"}</div>
        <div className="m-d">{t("trades.kpiProfitFactorDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={2}>
        <div className="m-k">{t("trades.kpiNetPnl")}</div>
        <div className={`m-v ${netPositive ? "pos" : "neg"}`}>
          {stats ? `${netPositive ? "+" : "-"}$${formatNumber(Math.abs(stats.netPnl), 0)}` : "—"}
        </div>
        <div className="m-d">
          <span className={pctPositive ? "pos" : "neg"}>
            {stats ? `${pctPositive ? "+" : ""}${stats.netPnlPct.toFixed(1)}%` : "—"}
          </span>
        </div>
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
      <td className="mono tiny">{row.openedAt}</td>
      <td className="sym">{row.symbol}</td>
      <td className={row.side === "long" ? "pos" : "neg"}>{t(SIDE_LABELS[row.side])}</td>
      <td className="tiny muted">{row.botName}</td>
      <td className="mono">{formatNumber(row.openPrice, 0)}</td>
      <td className={`mono ${row.closePrice === null ? "muted" : ""}`.trim()}>{formatNumber(row.closePrice, 0)}</td>
      <td className="mono">{formatNumber(row.quantity, 2)}</td>
      <td className={`mono ${pos ? "pos" : "neg"}`}>
        {pos ? "+" : "-"}${formatNumber(Math.abs(row.pnl), 0)} ({pos ? "+" : ""}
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

export function TradesPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);

  const t = useT();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TradeFilter>("all");
  // Bot 多选筛选：null 表示「未筛选 = 全选」，避免依赖列表加载时序。
  const [bots, setBots] = useState<Set<string> | null>(null);

  const { data: botList } = useApi<BotListItem[]>(() => listBots(), []);
  const botNames = useMemo(() => (botList ?? []).map((bot) => bot.name), [botList]);

  const toggleBot = (name: string) => {
    setBots((prev) => {
      const next = new Set(prev ?? botNames);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const { data: stats } = useApi<TradeStats>(() => getTradeStats(), []);

  // 选中的 bot 逗号拼接为后端 bots 过滤参数；全选（含未筛选）时传 undefined 表示不过滤。
  const botsParam = useMemo(() => {
    if (bots === null) return undefined;
    const selected = botNames.filter((b) => bots.has(b));
    if (selected.length === 0) return "";
    if (selected.length === botNames.length) return undefined;
    return selected.join(",");
  }, [bots, botNames]);

  const trimmedQuery = query.trim();
  const statusFilter = filter as TradeStatusFilter;

  const {
    data: rows,
    loading,
    error,
  } = useApi<Trade[]>(
    () =>
      listTrades({
        query: trimmedQuery || undefined,
        statusFilter,
        bots: botsParam,
      }),
    [trimmedQuery, statusFilter, botsParam],
  );

  return (
    <>
      <Topbar title={t("trades.title")} subtitle={t("trades.subtitle")} right={<TopbarActions />} />
      <div className="content pg-trades" ref={contentRef}>
        <StatCards stats={stats ?? null} />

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
          {botNames.length > 0 && (
            <div className="chips" data-multi>
              {botNames.map((b) => (
                <span
                  key={b}
                  className={`chip ${bots === null || bots.has(b) ? "on" : ""}`}
                  role="button"
                  onClick={() => toggleBot(b)}
                >
                  {b}
                </span>
              ))}
            </div>
          )}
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
              {loading && (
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
              {!loading &&
                !error &&
                rows?.map((row) => <TradeTableRow key={row.tradeRef} row={row} />)}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
