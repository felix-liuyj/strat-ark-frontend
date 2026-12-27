import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { getHeatmap, getMarketDetail, getMarketOverview, getTopMovers, listTickers } from "@/api/market";
import { useT } from "@/i18n/i18n";
import { addWatchlist, removeWatchlist, watchlistSymbols, getWatchlist } from "@/api/market";
import type { WatchlistSymbol } from "@/types/market";
import { useUI } from "@/ui/UIProvider";
import { NotificationBell } from "@/components/NotificationBell";
import { Seg } from "@/components/Seg";
import type { CandleTimeframe, HeatmapCell, MarketDetail, MarketOverview, MarketTicker, TopMovers } from "@/types/market";
import {
  buildCandleGeoms,
  CANDLE_H,
  CANDLE_W,
  type CandleGeom,
  formatPct,
  formatPrice,
  formatVolume,
  heatTone,
  sparkPoints,
  sparkUp,
} from "@/pages/market/data";
import "@/pages/market/market.css";

/** 主图默认标的（K 线取自 /market/tickers/{symbol}）。 */
const CHART_SYMBOL = "BTC/USDT";

/** 主图周期切换：Seg 展示文案与请求参数的对应表。 */
const CHART_TIMEFRAMES: { label: string; value: CandleTimeframe }[] = [
  { label: "15m", value: "15m" },
  { label: "1H", value: "1h" },
  { label: "4H", value: "4h" },
  { label: "1D", value: "1d" },
];

/** Market 行情页一次拉取的聚合数据（KPI / 涨跌榜 / 行情列表 / 热力图）。 */
interface MarketPageData {
  overview: MarketOverview;
  movers: TopMovers;
  heatmap: HeatmapCell[];
}

async function loadMarketPage(): Promise<MarketPageData> {
  const [overview, movers, heatmap] = await Promise.all([
    getMarketOverview(),
    getTopMovers(3),
    getHeatmap(),
  ]);
  return { overview, movers, heatmap };
}

/** 详情页跳转地址（带 symbol 查询参数）。 */
function detailPath(symbol: string, market = "spot"): string {
  return `/market-detail?symbol=${encodeURIComponent(symbol)}&market=${market}`;
}

/** 自选行情过滤分类（对应 Watchlist 的 chips 单选；label 为 i18n key，渲染处过 t）。 */
type WatchFilter = "all" | "spot" | "futures" | "watch";
const WATCH_TABS: { key: WatchFilter; label: string }[] = [
  { key: "watch", label: "market.watchlist" },
  { key: "all", label: "market.tab.all" },
  { key: "spot", label: "market.tab.spot" },
  { key: "futures", label: "market.tab.futures" },
];

function TrendIcon({ direction }: { direction: "up" | "down" }) {
  const path = direction === "up" ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6";
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function TokenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <circle cx="12" cy="12" r="6.2" />
    </svg>
  );
}

/** 顶栏右侧：模拟盘标识 + 通知铃（未读数驱动红点）。 */
function TopbarRight() {
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        {t("market.modeDry")}
      </span>
      <NotificationBell />
    </>
  );
}

/** 蜡烛图：把后端 OHLC 序列按 min/max 归一投影成 SVG 渲染（数据取自 /market/tickers/{symbol}）。 */
function Candles({ geoms }: { geoms: CandleGeom[] }) {
  return (
    <svg viewBox={`0 0 ${CANDLE_W} ${CANDLE_H}`} preserveAspectRatio="none" style={{ width: "100%", height: 280 }}>
      <g stroke="rgba(148,163,184,.08)">
        <line x1="0" y1="70" x2="760" y2="70" />
        <line x1="0" y1="140" x2="760" y2="140" />
        <line x1="0" y1="210" x2="760" y2="210" />
      </g>
      {geoms.map((c, i) => (
        <g key={i}>
          <line x1={c.x} y1={c.hy} x2={c.x} y2={c.ly} stroke={c.col} strokeWidth={1.4} />
          <rect x={c.bx} y={c.by} width={c.bw} height={c.bh} rx={1} fill={c.col} />
        </g>
      ))}
    </svg>
  );
}

/** 单个 KPI 卡：数值 + 24h 变化（带升降箭头与配色）。 */
function MetricCard({ labelKey, value, changePct, order }: {
  labelKey: string;
  value: string;
  changePct?: number;
  order: number;
}) {
  const t = useT();
  const positive = (changePct ?? 0) >= 0;
  return (
    <div className="panel metric" data-rise data-order={order}>
      <div className="m-k">{t(labelKey)}</div>
      <div className="m-v">{value || "—"}</div>
      {value && changePct != null && <div className="m-d">
        <span className={positive ? "pos" : "neg"}>
          <TrendIcon direction={positive ? "up" : "down"} /> {formatPct(changePct)}
        </span>{" "}
        24h
      </div>}
    </div>
  );
}

/** 涨跌榜单行（标的 + 价格 + 涨跌幅）。 */
function MoverRow({ ticker }: { ticker: MarketTicker }) {
  const positive = ticker.changePct >= 0;
  return (
    <div className="mover">
      <span className="mi" style={{ color: positive ? "#22C55E" : "#94A3B8" }}>
        <TokenIcon />
      </span>
      <div>
        <div className="mn">{ticker.symbol}</div>
        <div className="tiny muted">${formatPrice(ticker.price)}</div>
      </div>
      <span className={`mp ${positive ? "pos" : "neg"}`}>{formatPct(ticker.changePct)}</span>
    </div>
  );
}

/** 自选行情表格单行（行/详情链接均跳详情页；7D 走势取 ticker.spark 真实日线收盘序列）。 */
function WatchRow({ ticker, action }: { ticker: MarketTicker; action: React.ReactNode }) {
  const t = useT();
  const navigate = useNavigate();
  const positive = ticker.changePct >= 0;
  const spark = ticker.spark;
  const up = sparkUp(spark);
  return (
    <tr className="row-hover" style={{ cursor: "pointer" }} onClick={() => navigate(detailPath(ticker.symbol, ticker.marketType))}>
      <td className="sym">{ticker.symbol}<div className="tiny muted">{t(`market.tab.${ticker.marketType}`)}</div></td>
      <td className="mono">${formatPrice(ticker.price)}</td>
      <td className={`${positive ? "pos" : "neg"} mono`}>{formatPct(ticker.changePct)}</td>
      <td className="mono muted">${formatVolume(ticker.volume)}</td>
      <td>
        {spark.length < 2 ? (
          <span className="tiny muted">—</span>
        ) : (
          <svg width="120" height="30" viewBox="0 0 120 30">
            <polyline
              points={sparkPoints(spark)}
              fill="none"
              stroke={up ? "#22C55E" : "#EF4444"}
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </td>
      <td onClick={(event) => event.stopPropagation()}>{action}</td>
      <td style={{ textAlign: "right" }}>
        <Link
          className="tiny"
          style={{ color: "var(--brand)" }}
          to={detailPath(ticker.symbol, ticker.marketType)}
          onClick={(e) => e.stopPropagation()}
        >
          {t("market.detail")}
        </Link>
      </td>
    </tr>
  );
}

/** 主图卡：BTC/USDT 真实价格头 + 周期联动 K 线（独立请求，周期切换只重拉本卡）。 */
function MainChartCard() {
  const t = useT();
  const [tfIndex, setTfIndex] = useState(1);
  const timeframe = CHART_TIMEFRAMES[tfIndex].value;
  const { data: detail, loading } = useApi<MarketDetail>(
    () => getMarketDetail(CHART_SYMBOL, timeframe),
    [timeframe],
  );
  const candleGeoms = useMemo(() => buildCandleGeoms(detail?.candles ?? []), [detail]);
  const ticker = detail?.ticker;
  const positive = (ticker?.changePct ?? 0) >= 0;

  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="mkt-chart-head">
        <div className="bot-ico" style={{ background: "rgba(245,158,11,.14)", color: "var(--warn)" }}>
          <TokenIcon />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{ticker?.symbol ?? CHART_SYMBOL}</div>
          <div className="tiny muted">{t("market.btcVenue")}</div>
        </div>
        <div style={{ marginLeft: 8 }}>
          <div className="mkt-px">{ticker ? `$${formatPrice(ticker.price)}` : "—"}</div>
        </div>
        {ticker && (
          <span className={`badge ${positive ? "badge-run" : "badge-live"}`} style={{ height: 24 }}>
            <span className="dot" />
            {formatPct(ticker.changePct)}
          </span>
        )}
        <div className="spacer" />
        <Seg options={CHART_TIMEFRAMES.map((tf) => tf.label)} index={tfIndex} onChange={setTfIndex} />
      </div>
      {candleGeoms.length === 0 ? (
        <div className="tiny muted" style={{ height: 280, display: "grid", placeItems: "center" }}>
          {loading ? t("common.loading") : t("common.empty")}
        </div>
      ) : (
        <Candles geoms={candleGeoms} />
      )}
    </div>
  );
}

const marketKey = (item: WatchlistSymbol) => `${item.marketType}:${item.symbol}`;

function Quotes({ filter, onChange }: { filter: WatchFilter; onChange: (value: WatchFilter) => void }) {
  const t = useT();
  const ui = useUI();
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const saved = useApi(watchlistSymbols, []);
  const currentFilter = useRef(filter);
  currentFilter.current = filter;
  const quotes = useApi(async () => ({
    filter, rows: await (filter === "watch" ? getWatchlist() : listTickers(filter)),
  }), [filter]);
  const watched = new Set(saved.data?.map(marketKey));
  const rows = quotes.data?.filter === filter
    ? quotes.data.rows.filter((item) => filter !== "watch" || !saved.data || watched.has(marketKey(item))) : [];
  const missing = filter === "watch" && !quotes.loading && quotes.data?.filter === filter
    ? saved.data?.filter((item) => !rows.some((row) => marketKey(item) === marketKey(row))) ?? [] : [];
  const refresh = () => {
    saved.refetch();
    quotes.refetch();
  };
  const toggle = async (item: WatchlistSymbol) => {
    const key = marketKey(item);
    if (busy.has(key)) return;
    setBusy((prev) => new Set(prev).add(key));
    try {
      const action = watched.has(key) ? removeWatchlist : addWatchlist;
      await action(item.symbol, item.marketType);
    } catch {
      ui.toast(t("market.unconfirmed"), "warn");
    } finally {
      saved.refetch();
      if (currentFilter.current === "watch") quotes.refetch();
      setBusy((prev) => new Set([...prev].filter((value) => value !== key)));
    }
  };
  const action = (item: WatchlistSymbol) => {
    const key = marketKey(item);
    return <button className="btn btn-ghost btn-sm" disabled={busy.has(key) || saved.loading || !saved.data || !!saved.error}
      onClick={() => toggle(item)}>
      {t(busy.has(key) || saved.loading ? "common.loading" : saved.error ? "market.unconfirmed" : watched.has(key) ? "market.remove" : "market.add")}
    </button>;
  };
  return (
    <div className="panel card" data-rise data-order={4} style={{ marginBottom: 18 }}>
      <div className="card-head">
        <h3>{t("market.pairs")}</h3>
        <div className="chips">
          {WATCH_TABS.map(({ key, label }) => (
            <button key={key} className={`chip ${filter === key ? "on" : ""}`} aria-pressed={filter === key}
              onClick={() => onChange(key)}>{t(label)}</button>
          ))}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={refresh} disabled={saved.loading || quotes.loading}>
          {t(saved.loading || quotes.loading ? "common.loading" : "a11y.refresh")}
        </button>
      </div>
      {(quotes.error || saved.error) && <div role="alert" className="neg">{quotes.error || saved.error}</div>}
      {!quotes.error && !quotes.loading && !rows.length && !missing.length && <div className="tiny muted">{t("common.empty")}</div>}
      {rows.length > 0 && <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <thead><tr>
            <th>{t("th.pair")}</th><th>{t("th.price")}</th><th>24h %</th>
            <th>{t("market.volume24hCol")}</th><th>{t("market.trend7d")}</th>
            <th>{t("market.watchlist")}</th><th />
          </tr></thead>
          <tbody>{rows.map((ticker) => <WatchRow key={marketKey(ticker)} ticker={ticker} action={action(ticker)} />)}</tbody>
        </table>
      </div>}
      {missing.map((item) => <div key={marketKey(item)} className="kv">
        <span>{item.symbol} · {t(`market.tab.${item.marketType}`)} · {t("market.unavailable")}</span>
        {action(item)}
      </div>)}
    </div>
  );
}

/** Market 行情主体：市场 KPI、主图、涨跌榜、自选行情和热力图。 */
function MarketBody({ data }: { data: MarketPageData }) {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const filter = WATCH_TABS.find((item) => item.key === params.get("tab"))?.key ?? "spot";
  const setFilter = (tab: WatchFilter) => setParams({ tab });
  const { gainers, losers } = data.movers;
  const o = data.overview;

  return (
    <>
      {/* 市场 KPI */}
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <MetricCard labelKey="market.totalCap" value={o.totalMarketCap} changePct={o.totalMarketCapChangePct} order={1} />
        <MetricCard labelKey="market.volume24h" value={o.volume24h} order={1} />
        <MetricCard
          labelKey="market.btcDominance"
          value={o.totalMarketCap ? `${o.btcDominance.toFixed(1)}%` : ""}
          order={2}
        />
        <div className="panel metric" data-rise data-order={2}>
          <div className="m-k">{t("market.fearGreed")}</div>
          <div className="m-v" style={{ color: "var(--success)" }}>
            {o.fearGreedLabel ? o.fearGreed : "—"}
          </div>
          <div className="m-d">{t(o.fearGreedLabel)}</div>
        </div>
      </div>

      {/* 主图 + 涨跌榜 */}
      <div className="grid" style={{ gridTemplateColumns: "1.65fr 1fr", marginBottom: 18 }}>
        <MainChartCard />

        <div className="panel card" data-rise data-order={3}>
          <div className="card-head">
            <h3>{t("market.topMovers")}</h3>
            <span className="tiny muted">24h</span>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 4 }}>
            {t("market.gainers")}
          </div>
          {gainers.length === 0 ? (
            <div className="tiny muted" style={{ padding: "6px 0" }}>{t("common.empty")}</div>
          ) : (
            gainers.map((ticker) => <MoverRow key={ticker.symbol} ticker={ticker} />)
          )}
          <div style={{ fontSize: 11, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".08em", margin: "16px 0 4px" }}>
            {t("market.losers")}
          </div>
          {losers.length === 0 ? (
            <div className="tiny muted" style={{ padding: "6px 0" }}>{t("common.empty")}</div>
          ) : (
            losers.map((ticker) => <MoverRow key={ticker.symbol} ticker={ticker} />)
          )}
        </div>
      </div>

      <Quotes filter={filter} onChange={setFilter} />

      {/* 热力图 */}
      <div className="panel card" data-rise data-order={5}>
        <div className="card-head">
          <h3>{t("market.heatmap")}</h3>
          <span className="tiny muted">{t("market.by24hChange")}</span>
        </div>
        {data.heatmap.length === 0 ? (
          <div className="tiny muted" style={{ padding: "10px 0" }}>{t("common.empty")}</div>
        ) : (
          <div className="heat">
            {data.heatmap.map((cell) => {
              const [bg, bd, c] = heatTone(cell.changePct);
              return (
                <div className="hc" style={{ background: bg, borderColor: bd }} key={cell.symbol}>
                  <span className="hs">{cell.symbol}</span>
                  <span className="hp" style={{ color: c }}>
                    {formatPct(cell.changePct)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

/** Market 行情：市场 KPI、主图、涨跌榜、自选行情和热力图，数据取自 /market。 */
export function MarketPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const { data, loading, error, refetch } = useApi<MarketPageData>(() => loadMarketPage(), []);

  return (
    <>
      <Topbar title={t("market.title")} subtitle={t("market.subtitle")} right={<TopbarRight />} />
      <div className="content pg-market" ref={contentRef}>
        {loading && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}
          <button className="btn btn-ghost" onClick={refetch}>{t("a11y.refresh")}</button>
        </div>}
        {data && !loading && <MarketBody data={data} />}
      </div>
    </>
  );
}
