import { useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { getMarketDetail } from "@/api/market";
import { useT } from "@/i18n/i18n";
import { Seg } from "@/components/Seg";
import type { Candle, MarketDetail, OrderBookLevel, TickerAiSnapshot, TradeTick } from "@/types/market";
import {
  buildCandleGeoms,
  CANDLE_H,
  CANDLE_W,
  formatAmount,
  formatPct,
  formatPrice,
  formatSignedPrice,
  formatTimeHm,
  formatVolume,
  ratingView,
  type CandleGeom,
} from "@/pages/market-detail/data";
import "@/pages/market-detail/market-detail.css";

const DEFAULT_SYMBOL = "BTC/USDT";

function ArrowLeftIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function BtcIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M10 7v10M13.8 7.5c1.5.2 2.4.9 2.4 2s-.9 1.8-2.3 2M10 11.5h4.3c1.6 0 2.6.8 2.6 2.2 0 1.5-1 2.3-2.8 2.3H10M8.4 7h5M8.4 17h5" />
    </svg>
  );
}

/** 顶栏标题：返回 Market 链接 + 当前标的名（折进 title 槽，保持 .tb-title 视觉）。 */
function DetailTitle({ symbol }: { symbol: string }) {
  const t = useT();
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Link className="tiny" to="/market" style={{ color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 5 }}>
        <ArrowLeftIcon />
        {t("marketDetail.backToMarket")}
      </Link>
      <span>{symbol}</span>
    </span>
  );
}

/** 蜡烛图：把后端 OHLC 序列投影成 SVG 渲染（替换原静态 mock）。 */
function Candles({ geoms }: { geoms: CandleGeom[] }) {
  return (
    <svg viewBox={`0 0 ${CANDLE_W} ${CANDLE_H}`} preserveAspectRatio="none" style={{ width: "100%", height: 320 }}>
      <g stroke="rgba(148,163,184,.07)">
        <line x1="0" y1="80" x2="760" y2="80" />
        <line x1="0" y1="160" x2="760" y2="160" />
        <line x1="0" y1="240" x2="760" y2="240" />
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

/** 订单簿行（卖/买盘共用，含深度条）。深度条按当前侧最大累计量归一。 */
function OrderRow({ level, maxTotal, side }: { level: OrderBookLevel; maxTotal: number; side: "ask" | "bid" }) {
  const col = side === "ask" ? "var(--danger)" : "var(--success)";
  const depthW = maxTotal > 0 ? Math.min(100, (level.total / maxTotal) * 100) : 0;
  return (
    <div className="ob-row">
      <span className="depth" style={{ width: `${depthW}%`, background: col }} />
      <span style={{ color: col }}>{formatPrice(level.price)}</span>
      <span className="a2">{formatAmount(level.amount)}</span>
      <span className="a3">{level.total.toFixed(2)}</span>
    </div>
  );
}

/** 单根 K 线的 OHLC + 量数值（图表下方说明），取序列最后一根。 */
function CandleStats({ candle }: { candle: Candle | undefined }) {
  if (!candle) return null;
  return (
    <div style={{ display: "flex", gap: 14, fontSize: 11.5, color: "var(--text-mut)", marginTop: 8, fontFamily: "var(--font-mono)" }}>
      <span>
        O <span style={{ color: "var(--text-dim)" }}>{formatPrice(candle.open)}</span>
      </span>
      <span>
        H <span className="pos">{formatPrice(candle.high)}</span>
      </span>
      <span>
        L <span className="neg">{formatPrice(candle.low)}</span>
      </span>
      <span>
        C <span style={{ color: "var(--text-dim)" }}>{formatPrice(candle.close)}</span>
      </span>
      <span>
        Vol <span style={{ color: "var(--text-dim)" }}>{formatVolume(candle.volume)}</span>
      </span>
    </div>
  );
}

/** 头部价格区：当前价、24h 涨跌（幅 + 绝对值）、由 K 线派生的 24h 高/低/量。 */
function PriceHead({ data }: { data: MarketDetail }) {
  const t = useT();
  const { ticker, candles } = data;
  const positive = ticker.changePct >= 0;
  const prevClose = ticker.price / (1 + ticker.changePct / 100);
  const absChange = ticker.price - prevClose;
  const high = candles.length > 0 ? Math.max(...candles.map((c) => c.high)) : ticker.price;
  const low = candles.length > 0 ? Math.min(...candles.map((c) => c.low)) : ticker.price;

  return (
    <div className="md-head" data-rise data-order={1}>
      <div className="md-ic"><BtcIcon /></div>
      <div>
        <div className="md-px">${formatPrice(ticker.price)}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
          <span className={`badge ${positive ? "badge-run" : "badge-live"}`} style={{ height: 22 }}>
            <span className="dot" />
            {formatPct(ticker.changePct)} · {formatSignedPrice(absChange)}
          </span>
          <span className="tiny muted">24h</span>
        </div>
      </div>
      <div className="md-stats">
        <div className="md-stat">
          <div className="k">{t("marketDetail.high24h")}</div>
          <div className="v pos">{formatPrice(high)}</div>
        </div>
        <div className="md-stat">
          <div className="k">{t("marketDetail.low24h")}</div>
          <div className="v neg">{formatPrice(low)}</div>
        </div>
        <div className="md-stat">
          <div className="k">{t("marketDetail.vol24h")}</div>
          <div className="v">{formatVolume(ticker.volume)}</div>
        </div>
      </div>
    </div>
  );
}

/** 订单簿面板：卖盘 / 中间价 / 买盘，数据取自 orderBook。 */
function OrderBookPanel({ data }: { data: MarketDetail }) {
  const t = useT();
  const { orderBook } = data;
  const maxTotal = Math.max(
    0,
    ...orderBook.asks.map((l) => l.total),
    ...orderBook.bids.map((l) => l.total),
  );
  const bidPct = Math.round(orderBook.bidRatio * 100);

  return (
    <div className="panel card" data-rise data-order={2}>
      <div className="card-head">
        <h3>{t("marketDetail.orderBook")}</h3>
        <span className="tiny muted">{t("marketDetail.group05")}</span>
      </div>
      <div className="ob-head">
        <span>{t("marketDetail.priceUsdt")}</span>
        <span style={{ textAlign: "right" }}>{t("marketDetail.sizeBtc")}</span>
        <span style={{ textAlign: "right" }}>{t("marketDetail.cumulative")}</span>
      </div>
      <div>
        {orderBook.asks.map((level, i) => (
          <OrderRow key={`ask-${i}`} level={level} maxTotal={maxTotal} side="ask" />
        ))}
      </div>
      <div className="ob-mid">
        <span className="p pos">{formatPrice(orderBook.midPrice)}</span>
        <span className="tiny muted">≈ ${formatPrice(orderBook.midPrice)}</span>
        <span className="badge badge-run" style={{ height: 22 }}>
          <span className="dot" />
          {t("marketDetail.bids")} {bidPct}%
        </span>
      </div>
      <div>
        {orderBook.bids.map((level, i) => (
          <OrderRow key={`bid-${i}`} level={level} maxTotal={maxTotal} side="bid" />
        ))}
      </div>
    </div>
  );
}

/** 成交流面板：最近逐笔成交，数据取自 tape。 */
function TapePanel({ tape }: { tape: TradeTick[] }) {
  const t = useT();
  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="card-head">
        <h3>{t("marketDetail.recentTrades")}</h3>
      </div>
      <div className="ob-head">
        <span>{t("th.price")}</span>
        <span style={{ textAlign: "right" }}>{t("th.size")}</span>
        <span style={{ textAlign: "right" }}>{t("th.time")}</span>
      </div>
      {tape.length === 0 ? (
        <div className="tiny muted" style={{ padding: "10px 4px" }}>{t("common.empty")}</div>
      ) : (
        <div>
          {tape.map((tick, i) => (
            <div className="tape-row" key={i}>
              <span className={tick.isBuy ? "pos" : "neg"}>{formatPrice(tick.price)}</span>
              <span className="a2" style={{ color: "var(--text-dim)" }}>
                {formatAmount(tick.amount)}
              </span>
              <span className="a3" style={{ color: "var(--text-mut)" }}>
                {formatTimeHm(tick.ts)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** 后端 trend 串 → 展示文案 i18n key（up / down / 其它震荡）。 */
function trendKey(trend: string): string {
  const key = trend.trim().toLowerCase();
  if (key === "up" || key === "bull" || key === "bullish") return "marketDetail.trendValueUp";
  if (key === "down" || key === "bear" || key === "bearish") return "marketDetail.trendValueDown";
  return "marketDetail.trendValueFlat";
}

/** AI 快照面板：评级 / 信心 / 趋势 / 入场区间 / 止损 / 止盈，数据取自 aiSnapshot。 */
function AiSnapshotPanel({ snapshot }: { snapshot: TickerAiSnapshot }) {
  const t = useT();
  const view = ratingView(snapshot.rating);
  const confidencePct = Math.round(snapshot.confidence);
  const takeProfit = snapshot.takeProfit.length > 0 ? snapshot.takeProfit.map((tp) => formatPrice(tp)).join(" · ") : "—";

  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="card-head">
        <h3>{t("marketDetail.aiSnapshot")}</h3>
        <span className={`badge badge-${view.variant}`} style={{ height: 22 }}>
          <span className="dot" />
          {formatTimeHm(Math.floor(new Date(snapshot.generatedAt).getTime() / 1000))}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 0 14px", borderBottom: "1px solid var(--line)" }}>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: view.color }}>
          {t(view.labelKey)}
        </div>
        <div className="tiny muted">
          {t("marketDetail.confidence")} {confidencePct}% · {t("marketDetail.trend")} {t(trendKey(snapshot.trend))}
        </div>
      </div>
      <div className="kv">
        <span className="k">{t("marketDetail.entryZone")}</span>
        <span className="v mono" style={{ color: "var(--brand)" }}>
          {formatPrice(snapshot.entryLow)}–{formatPrice(snapshot.entryHigh)}
        </span>
      </div>
      <div className="kv">
        <span className="k">{t("marketDetail.stopLoss")}</span>
        <span className="v mono neg">{formatPrice(snapshot.stopLoss)}</span>
      </div>
      <div className="kv">
        <span className="k">{t("marketDetail.takeProfit")}</span>
        <span className="v mono pos">{takeProfit}</span>
      </div>
      <Link className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 12 }} to="/ai-research">
        {t("marketDetail.fullReport")}
        <ArrowRightIcon />
      </Link>
    </div>
  );
}

/** 关联机器人面板（详情接口不含 bot 关联，保留为引导装饰）。 */
function LinkedBotsPanel() {
  const t = useT();
  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="card-head">
        <h3>{t("marketDetail.linkedBots")}</h3>
      </div>
      <div className="bot-row" style={{ marginBottom: 10 }}>
        <span className="bot-ico" style={{ width: 34, height: 34, fontSize: 14 }}>
          <BtcIcon />
        </span>
        <div className="bot-meta">
          <div className="bn">{t("botDetail.name")}</div>
          <div className="bs">{t("marketDetail.positions2")} · +1.8%</div>
        </div>
        <span className="badge badge-run" style={{ height: 22 }}>
          <span className="dot" />
          {t("status.running")}
        </span>
      </div>
      <div style={{ padding: "12px 14px", border: "1px dashed var(--line)", borderRadius: 10, textAlign: "center" }}>
        <Link className="tiny" style={{ color: "var(--brand)" }} to="/bot-wizard">
          {t("marketDetail.createBotForPair")}
        </Link>
      </div>
      <div className="kv" style={{ marginTop: 8 }}>
        <span className="k">{t("marketDetail.signals24h")}</span>
        <span className="v">{t("marketDetail.signalsCountLead")} {t("signals.side.long")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("marketDetail.linkedStrategy")}</span>
        <span className="v">TrendV1</span>
      </div>
    </div>
  );
}

/** Market Detail 主体：价格头、主图、订单簿、成交流、AI 快照、关联 Bot，数据取自 /market/tickers/{symbol}。 */
function MarketDetailBody({ data }: { data: MarketDetail }) {
  const t = useT();
  const geoms = buildCandleGeoms(data.candles);
  const lastCandle = data.candles.length > 0 ? data.candles[data.candles.length - 1] : undefined;

  return (
    <>
      <PriceHead data={data} />

      {/* 图表 + 订单簿 */}
      <div className="grid" style={{ gridTemplateColumns: "1.7fr 1fr", marginBottom: 18 }}>
        <div className="panel card" data-rise data-order={2}>
          <div className="card-head">
            <Seg options={["1m", "15m", "1H", "4H", "1D"]} defaultIndex={2} />
            <Seg options={[t("marketDetail.candles"), t("marketDetail.area"), t("marketDetail.depth")]} defaultIndex={0} />
          </div>
          {geoms.length === 0 ? (
            <div className="tiny muted" style={{ padding: "120px 0", textAlign: "center" }}>{t("common.empty")}</div>
          ) : (
            <Candles geoms={geoms} />
          )}
          <CandleStats candle={lastCandle} />
        </div>

        <OrderBookPanel data={data} />
      </div>

      {/* 成交 tape + AI + bots */}
      <div className="grid g-3">
        <TapePanel tape={data.tape} />
        <AiSnapshotPanel snapshot={data.aiSnapshot} />
        <LinkedBotsPanel />
      </div>
    </>
  );
}

/** Market Detail 单标的详情：symbol 取自查询参数 ?symbol=，缺省回退 BTC/USDT。 */
export function MarketDetailPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const [searchParams] = useSearchParams();
  const symbol = searchParams.get("symbol") || DEFAULT_SYMBOL;
  const { data, loading, error } = useApi<MarketDetail>(() => getMarketDetail(symbol), [symbol]);
  const titleSymbol = data?.ticker.symbol ?? symbol;

  return (
    <>
      <Topbar
        title={<DetailTitle symbol={titleSymbol} />}
        subtitle={t("marketDetail.subtitle")}
        right={
          <>
            <span className="mode-pill mode-dry">
              <span className="dot" />
              {t("marketDetail.modeDry")}
            </span>
            <Link className="btn btn-primary btn-sm" to="/ai-research">
              {t("marketDetail.aiAnalysis")}
              <ArrowRightIcon />
            </Link>
          </>
        }
      />
      <div className="content pg-market-detail" ref={contentRef}>
        {loading && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}</div>}
        {data && !loading && <MarketDetailBody data={data} />}
      </div>
    </>
  );
}
