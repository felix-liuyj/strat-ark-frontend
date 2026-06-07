import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Seg } from "@/components/Seg";
import { CANDLES, CANDLE_H, CANDLE_W, HEAT_DATA, WATCHLIST, heatTone, sparkPoints, sparkUp, type MarketSignal } from "@/pages/market/data";
import "@/pages/market/market.css";

/** 自选行情过滤分类（对应 Watchlist 的 chips 单选；label 为 i18n key，渲染处过 t）。 */
type WatchFilter = "all" | "spot" | "futures";
const WATCH_TABS: { key: WatchFilter; label: string }[] = [
  { key: "all", label: "market.tab.all" },
  { key: "spot", label: "market.tab.spot" },
  { key: "futures", label: "market.tab.futures" },
];

const SIGNAL_LABELS: Record<MarketSignal, string> = {
  watch: "status.watch",
  long: "signals.side.long",
  neutral: "signals.side.neutral",
  avoid: "market.signal.avoid",
};

function TrendIcon({ direction }: { direction: "up" | "down" }) {
  const path = direction === "up" ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6";
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function TokenIcon({ tone }: { tone: "btc" | "sol" | "avax" | "link" | "doge" | "ada" }) {
  const inner = tone === "link" ? <path d="M12 3.7 19 7.8v8.4l-7 4.1-7-4.1V7.8l7-4.1Z" /> : <circle cx="12" cy="12" r="6.2" />;
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      {inner}
      {tone === "btc" && <path d="M10 7v10M13.8 7.5c1.5.2 2.4.9 2.4 2s-.9 1.8-2.3 2M10 11.5h4.3c1.6 0 2.6.8 2.6 2.2 0 1.5-1 2.3-2.8 2.3H10M8.4 7h5M8.4 17h5" />}
      {tone === "avax" && <path d="m12 7 5 9H7l5-9Z" />}
      {tone === "doge" && <path d="M8.5 12h6M10 7v10h2.5a5 5 0 0 0 0-10H10Z" />}
      {tone === "ada" && <path d="M12 8.8v.01M8.9 10.5v.01M15.1 10.5v.01M9.7 14.7v.01M14.3 14.7v.01" />}
    </svg>
  );
}

/** 顶栏右侧：模拟盘标识 + 通知铃。 */
function TopbarRight() {
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        {t("market.modeDry")}
      </span>
      <button className="icon-btn" aria-label={t("a11y.notifications")}>
        <span className="ping" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
      </button>
    </>
  );
}

/** 蜡烛图（确定性数据静态渲染，对应源 #candles）。 */
function Candles() {
  return (
    <svg viewBox={`0 0 ${CANDLE_W} ${CANDLE_H}`} preserveAspectRatio="none" style={{ width: "100%", height: 280 }}>
      <g stroke="rgba(148,163,184,.08)">
        <line x1="0" y1="70" x2="760" y2="70" />
        <line x1="0" y1="140" x2="760" y2="140" />
        <line x1="0" y1="210" x2="760" y2="210" />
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

/** Market 行情：市场 KPI → 主图/涨跌榜 → 自选行情（可过滤、行点击跳详情）→ 热力图。 */
export function MarketPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const navigate = useNavigate();
  const t = useT();
  const [filter, setFilter] = useState<WatchFilter>("all");

  const rows = WATCHLIST.filter((r) => filter === "all" || r.market === filter);

  return (
    <>
      <Topbar title={t("market.title")} subtitle={t("market.subtitle")} right={<TopbarRight />} />
      <div className="content pg-market" ref={contentRef}>
        {/* 市场 KPI */}
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("market.totalCap")}</div>
            <div className="m-v">$2.38T</div>
            <div className="m-d">
              <span className="pos"><TrendIcon direction="up" /> +1.8%</span> 24h
            </div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("market.volume24h")}</div>
            <div className="m-v">$98.2B</div>
            <div className="m-d">
              <span className="neg"><TrendIcon direction="down" /> -4.1%</span> 24h
            </div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("market.btcDominance")}</div>
            <div className="m-v">54.2%</div>
            <div className="m-d">
              <span className="pos"><TrendIcon direction="up" /> +0.3%</span> 24h
            </div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("market.fearGreed")}</div>
            <div className="m-v" style={{ color: "var(--success)" }}>
              62
            </div>
            <div className="m-d">{t("market.greed")}</div>
          </div>
        </div>

        {/* 主图 + 涨跌榜 */}
        <div className="grid" style={{ gridTemplateColumns: "1.65fr 1fr", marginBottom: 18 }}>
          <div className="panel card" data-rise data-order={3}>
            <div className="mkt-chart-head">
              <div className="bot-ico" style={{ background: "rgba(245,158,11,.14)", color: "var(--warn)" }}>
                <TokenIcon tone="btc" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>BTC/USDT</div>
                <div className="tiny muted">{t("market.btcVenue")}</div>
              </div>
              <div style={{ marginLeft: 8 }}>
                <div className="mkt-px">$68,610</div>
              </div>
              <span className="badge badge-run" style={{ height: 24 }}>
                <span className="dot" />
                +1.42%
              </span>
              <div className="spacer" />
              <Seg options={["15m", "1H", "4H", "1D"]} defaultIndex={1} />
            </div>
            <Candles />
          </div>

          <div className="panel card" data-rise data-order={3}>
            <div className="card-head">
              <h3>{t("market.topMovers")}</h3>
              <span className="tiny muted">24h</span>
            </div>
            <div style={{ fontSize: 11, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 4 }}>
              {t("market.gainers")}
            </div>
            <div className="mover">
              <span className="mi" style={{ color: "#F59E0B" }}>
                <TokenIcon tone="sol" />
              </span>
              <div>
                <div className="mn">SOL/USDT</div>
                <div className="tiny muted">$172.4</div>
              </div>
              <span className="mp pos">+8.6%</span>
            </div>
            <div className="mover">
              <span className="mi" style={{ color: "#22C55E" }}>
                <TokenIcon tone="avax" />
              </span>
              <div>
                <div className="mn">AVAX/USDT</div>
                <div className="tiny muted">$38.2</div>
              </div>
              <span className="mp pos">+6.1%</span>
            </div>
            <div className="mover">
              <span className="mi" style={{ color: "#60A5FA" }}>
                <TokenIcon tone="link" />
              </span>
              <div>
                <div className="mn">LINK/USDT</div>
                <div className="tiny muted">$18.9</div>
              </div>
              <span className="mp pos">+4.7%</span>
            </div>
            <div style={{ fontSize: 11, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".08em", margin: "16px 0 4px" }}>
              {t("market.losers")}
            </div>
            <div className="mover">
              <span className="mi" style={{ color: "#94A3B8" }}>
                <TokenIcon tone="doge" />
              </span>
              <div>
                <div className="mn">DOGE/USDT</div>
                <div className="tiny muted">$0.142</div>
              </div>
              <span className="mp neg">-5.3%</span>
            </div>
            <div className="mover">
              <span className="mi" style={{ color: "#94A3B8" }}>
                <TokenIcon tone="ada" />
              </span>
              <div>
                <div className="mn">ADA/USDT</div>
                <div className="tiny muted">$0.452</div>
              </div>
              <span className="mp neg">-3.8%</span>
            </div>
          </div>
        </div>

        {/* 自选行情（chips 过滤，行点击跳详情） */}
        <div className="panel card" data-rise data-order={4} style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>{t("market.watchlist")}</h3>
            <div className="chips">
              {WATCH_TABS.map((tab) => (
                <span
                  key={tab.key}
                  className={`chip ${filter === tab.key ? "on" : ""}`}
                  role="button"
                  onClick={() => setFilter(tab.key)}
                >
                  {t(tab.label)}
                </span>
              ))}
            </div>
          </div>
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("th.pair")}</th>
                <th className="mono">{t("th.price")}</th>
                <th>24h %</th>
                <th className="mono">{t("market.volume24hCol")}</th>
                <th>{t("market.trend7d")}</th>
                <th>{t("market.aiSignal")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const cls = r.pct >= 0 ? "pos" : "neg";
                const sign = r.pct >= 0 ? "+" : "";
                const up = sparkUp(r.spark);
                return (
                  <tr className="row-hover" style={{ cursor: "pointer" }} key={r.pair} onClick={() => navigate("/market-detail")}>
                    <td className="sym">{r.pair}</td>
                    <td className="mono">${r.price}</td>
                    <td className={`${cls} mono`}>
                      {sign}
                      {r.pct.toFixed(2)}%
                    </td>
                    <td className="mono muted">${r.vol}</td>
                    <td>
                      <svg width="120" height="30" viewBox="0 0 120 30">
                        <polyline
                          points={sparkPoints(r.spark)}
                          fill="none"
                          stroke={up ? "#22C55E" : "#EF4444"}
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </td>
                    <td>
                      <span className={`badge badge-${r.badge}`} style={{ height: 22 }}>
                        <span className="dot" />
                        {t(SIGNAL_LABELS[r.signal])}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Link
                        className="tiny"
                        style={{ color: "var(--brand)" }}
                        to="/market-detail"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {t("market.detail")}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 热力图 */}
        <div className="panel card" data-rise data-order={5}>
          <div className="card-head">
            <h3>{t("market.heatmap")}</h3>
            <span className="tiny muted">{t("market.by24hChange")}</span>
          </div>
          <div className="heat">
            {HEAT_DATA.map(([sym, v]) => {
              const [bg, bd, c] = heatTone(v);
              return (
                <div className="hc" style={{ background: bg, borderColor: bd }} key={sym}>
                  <span className="hs">{sym}</span>
                  <span className="hp" style={{ color: c }}>
                    {v >= 0 ? "+" : ""}
                    {v}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
