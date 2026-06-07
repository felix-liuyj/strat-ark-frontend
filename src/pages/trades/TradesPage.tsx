import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { TRADES, TRADE_FILTERS, TRADE_BOTS, type TradeFilter, type TradeRow } from "@/pages/trades/data";
import "@/pages/trades/trades.css";

/** 顶栏右侧：Dry-run 标签 + 导出 CSV。 */
function TopbarActions() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        <span>{t("Dry-run 模拟盘")}</span>
      </span>
      <button className="btn btn-ghost btn-sm" onClick={() => ui.toast(t("交易记录已导出 · 开始下载"), "ok")}>
        {t("导出 CSV")}
      </button>
    </>
  );
}

/** 单条交易记录行。 */
function TradeTableRow({ t }: { t: TradeRow }) {
  const pos = t.pnl >= 0;
  const open = t.status === "open";
  return (
    <tr className="row-hover">
      <td className="mono tiny">{t.time}</td>
      <td className="sym">{t.symbol}</td>
      <td className={t.side === "Long" ? "pos" : "neg"}>{t.side}</td>
      <td className="tiny muted">{t.bot}</td>
      <td className="mono">{t.open}</td>
      <td className={`mono ${t.close === "—" ? "muted" : ""}`.trim()}>{t.close}</td>
      <td className="mono">{t.qty}</td>
      <td className={`mono ${pos ? "pos" : "neg"}`}>
        {pos ? "+" : "-"}${Math.abs(t.pnl)} ({pos ? "+" : ""}
        {t.pnlPct}%)
      </td>
      <td className={`tiny ${open ? "" : "muted"}`.trim()}>{t.duration}</td>
      <td>
        {open ? (
          <Badge variant="run" height={22}>
            Open
          </Badge>
        ) : (
          <span className="badge badge-neutral" style={{ height: 22 }}>
            Closed
          </span>
        )}
      </td>
    </tr>
  );
}

export function TradesPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TradeFilter>("全部");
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
      if (filter === "Open 持仓中") matchFilter = t.status === "open";
      else if (filter === "Closed 已平仓") matchFilter = t.status === "closed";
      else if (filter === "盈利") matchFilter = t.pnl >= 0;
      else if (filter === "亏损") matchFilter = t.pnl < 0;
      return matchQuery && matchBot && matchFilter;
    });
  }, [query, filter, bots]);

  return (
    <>
      <Topbar
        title="Trades 交易记录"
        subtitle="全部机器人的开仓、平仓与未完成订单"
        right={<TopbarActions />}
      />
      <div className="content pg-trades" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">Total Trades · 总交易</div>
            <div className="m-v">
              <CountUp value={312} />
            </div>
            <div className="m-d">近 30 天</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">Win Rate · 胜率</div>
            <div className="m-v">57.4%</div>
            <div className="m-d">179 W / 133 L</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">Profit Factor · 盈亏比</div>
            <div className="m-v">1.92</div>
            <div className="m-d">毛利 / 毛损</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">Net PnL · 净盈亏</div>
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
            <input placeholder="搜索交易对…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="chips">
            {TRADE_FILTERS.map((f) => (
              <span
                key={f}
                className={`chip ${filter === f ? "on" : ""}`}
                role="button"
                onClick={() => setFilter(f)}
              >
                {f}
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
                <th>时间</th>
                <th>交易对</th>
                <th>方向</th>
                <th>Bot</th>
                <th className="mono">开仓</th>
                <th className="mono">平仓</th>
                <th className="mono">数量</th>
                <th className="mono">盈亏</th>
                <th>时长</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t, i) => (
                <TradeTableRow key={`${t.time}-${i}`} t={t} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
