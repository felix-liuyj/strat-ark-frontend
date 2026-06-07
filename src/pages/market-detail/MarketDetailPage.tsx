import { useRef } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Seg } from "@/components/Seg";
import { ASKS, BIDS, CANDLES, CANDLE_H, CANDLE_W, TAPE, type ObRow } from "@/pages/market-detail/data";
import "@/pages/market-detail/market-detail.css";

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

/** 顶栏标题：返回 Market 链接 + 标的名（折进 title 槽，保持 .tb-title 视觉）。 */
function DetailTitle() {
  const t = useT();
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Link className="tiny" to="/market" style={{ color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 5 }}>
        <ArrowLeftIcon />
        {t("marketDetail.backToMarket")}
      </Link>
      <span>BTC/USDT</span>
    </span>
  );
}

/** 蜡烛图（确定性数据静态渲染，对应源 #candles）。 */
function Candles() {
  return (
    <svg viewBox={`0 0 ${CANDLE_W} ${CANDLE_H}`} preserveAspectRatio="none" style={{ width: "100%", height: 320 }}>
      <g stroke="rgba(148,163,184,.07)">
        <line x1="0" y1="80" x2="760" y2="80" />
        <line x1="0" y1="160" x2="760" y2="160" />
        <line x1="0" y1="240" x2="760" y2="240" />
      </g>
      {CANDLES.map((c, i) => (
        <g key={i}>
          <line x1={c.x} y1={c.hy} x2={c.x} y2={c.ly} stroke={c.col} strokeWidth={1.4} />
          <rect x={c.bx} y={c.by} width={c.bw} height={c.bh} rx={1} fill={c.col} />
        </g>
      ))}
    </svg>
  );
}

/** 订单簿行（卖/买盘共用，含深度条）。 */
function OrderRow({ row }: { row: ObRow }) {
  return (
    <div className="ob-row">
      <span className="depth" style={{ width: `${row.depthW}%`, background: row.col }} />
      <span style={{ color: row.col }}>{row.price}</span>
      <span className="a2">{row.amt}</span>
      <span className="a3">{row.cum}</span>
    </div>
  );
}

/** Market Detail 单标的详情：价格头、主图、订单簿、成交、AI 快照和关联 Bot。 */
export function MarketDetailPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  return (
    <>
      <Topbar
        title={<DetailTitle />}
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
        <div className="md-head" data-rise data-order={1}>
          <div className="md-ic"><BtcIcon /></div>
          <div>
            <div className="md-px">$68,610</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
              <span className="badge badge-run" style={{ height: 22 }}>
                <span className="dot" />
                +1.42% · +$960
              </span>
              <span className="tiny muted">24h</span>
            </div>
          </div>
          <div className="md-stats">
            <div className="md-stat">
              <div className="k">{t("marketDetail.high24h")}</div>
              <div className="v pos">69,240</div>
            </div>
            <div className="md-stat">
              <div className="k">{t("marketDetail.low24h")}</div>
              <div className="v neg">67,180</div>
            </div>
            <div className="md-stat">
              <div className="k">{t("marketDetail.vol24h")}</div>
              <div className="v">32.4B</div>
            </div>
            <div className="md-stat">
              <div className="k">{t("marketDetail.funding")}</div>
              <div className="v pos">+0.012%</div>
            </div>
            <div className="md-stat">
              <div className="k">{t("marketDetail.openInterest")}</div>
              <div className="v">$8.2B</div>
            </div>
          </div>
        </div>

        {/* 图表 + 订单簿 */}
        <div className="grid" style={{ gridTemplateColumns: "1.7fr 1fr", marginBottom: 18 }}>
          <div className="panel card" data-rise data-order={2}>
            <div className="card-head">
              <Seg options={["1m", "15m", "1H", "4H", "1D"]} defaultIndex={2} />
              <Seg options={[t("marketDetail.candles"), t("marketDetail.area"), t("marketDetail.depth")]} defaultIndex={0} />
            </div>
            <Candles />
            <div style={{ display: "flex", gap: 14, fontSize: 11.5, color: "var(--text-mut)", marginTop: 8, fontFamily: "var(--font-mono)" }}>
              <span>
                O <span style={{ color: "var(--text-dim)" }}>68,050</span>
              </span>
              <span>
                H <span className="pos">69,240</span>
              </span>
              <span>
                L <span className="neg">67,180</span>
              </span>
              <span>
                C <span style={{ color: "var(--text-dim)" }}>68,610</span>
              </span>
              <span>
                Vol <span style={{ color: "var(--text-dim)" }}>1.2K BTC</span>
              </span>
            </div>
          </div>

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
              {ASKS.map((r, i) => (
                <OrderRow row={r} key={`ask-${i}`} />
              ))}
            </div>
            <div className="ob-mid">
              <span className="p pos">68,610</span>
              <span className="tiny muted">≈ $68,610</span>
              <span className="badge badge-run" style={{ height: 22 }}>
                <span className="dot" />
                {t("marketDetail.bids53")}
              </span>
            </div>
            <div>
              {BIDS.map((r, i) => (
                <OrderRow row={r} key={`bid-${i}`} />
              ))}
            </div>
          </div>
        </div>

        {/* 成交 tape + AI + bots */}
        <div className="grid g-3">
          <div className="panel card" data-rise data-order={3}>
            <div className="card-head">
              <h3>{t("marketDetail.recentTrades")}</h3>
            </div>
            <div className="ob-head">
              <span>{t("th.price")}</span>
              <span style={{ textAlign: "right" }}>{t("th.size")}</span>
              <span style={{ textAlign: "right" }}>{t("th.time")}</span>
            </div>
            <div>
              {TAPE.map((t, i) => (
                <div className="tape-row" key={i}>
                  <span className={t.up ? "pos" : "neg"}>{t.price}</span>
                  <span className="a2" style={{ color: "var(--text-dim)" }}>
                    {t.amt}
                  </span>
                  <span className="a3" style={{ color: "var(--text-mut)" }}>
                    {t.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="panel card" data-rise data-order={3}>
            <div className="card-head">
              <h3>{t("marketDetail.aiSnapshot")}</h3>
              <span className="badge badge-dry" style={{ height: 22 }}>
                <span className="dot" />
                10:25
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 0 14px", borderBottom: "1px solid var(--line)" }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: "var(--warn)" }}>{t("status.watch")}</div>
              <div className="tiny muted">{t("marketDetail.confidence72")} · {t("marketDetail.trendUp")}</div>
            </div>
            <div className="kv">
              <span className="k">{t("marketDetail.entryZone")}</span>
              <span className="v mono" style={{ color: "var(--brand)" }}>
                68.1K–68.8K
              </span>
            </div>
            <div className="kv">
              <span className="k">{t("marketDetail.stopLoss")}</span>
              <span className="v mono neg">66,500</span>
            </div>
            <div className="kv">
              <span className="k">{t("marketDetail.takeProfit")}</span>
              <span className="v mono pos">70.5K · 72K</span>
            </div>
            <Link className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 12 }} to="/ai-research">
              {t("marketDetail.fullReport")}
              <ArrowRightIcon />
            </Link>
          </div>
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
        </div>
      </div>
    </>
  );
}
