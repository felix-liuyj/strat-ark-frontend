import { useRef } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { useUI } from "@/ui/UIProvider";
import { DrawChart } from "@/pages/backtest/DrawChart";
import { buildDailyCells, PAIRS, PAIR_MAX_ABS } from "@/pages/backtest/data";
import "@/pages/backtest/backtest.css";

/** Dry-run 模式标签（顶栏右侧） */
function ModePill() {
  const t = useT();
  return (
    <span className="mode-pill mode-dry">
      <span className="dot" />
      <span>{t("Dry-run 模拟盘")}</span>
    </span>
  );
}

export function BacktestPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const dailyCells = buildDailyCells();

  return (
    <>
      <Topbar
        title="Backtest Center"
        subtitle={t("用历史数据验证策略表现，评估收益、回撤、胜率与交易质量")}
        right={<ModePill />}
      />
      <div className="content pg-backtest" ref={contentRef}>
        {/* new backtest form */}
        <div className="panel card" data-rise data-order={1} style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>{t("New Backtest · 新建回测")}</h3>
          </div>
          <div className="form-grid" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
            <div className="fg">
              <label>{t("策略 Strategy")}</label>
              <select>
                <option>Trend EMA RSI V1</option>
                <option>RSI Bollinger Reversion</option>
                <option>Donchian Breakout</option>
              </select>
            </div>
            <div className="fg">
              <label>{t("交易对 Symbol")}</label>
              <select>
                <option>BTC/USDT</option>
                <option>ETH/USDT</option>
                <option>{t("多币种组合")}</option>
              </select>
            </div>
            <div className="fg">
              <label>{t("周期 Timeframe")}</label>
              <select>
                <option>1h</option>
                <option>15m</option>
                <option>4h</option>
                <option>1d</option>
              </select>
            </div>
            <div className="fg">
              <label>{t("时间范围 Date Range")}</label>
              <input defaultValue="2025-01-01 → 2026-06-01" />
            </div>
            <div className="fg">
              <label>{t("初始资金 Balance")}</label>
              <input defaultValue="10,000 USDT" />
            </div>
            <div className="fg">
              <label>{t("手续费 Fee")}</label>
              <input defaultValue="0.04%" />
            </div>
            <div className="fg">
              <label>{t("滑点 Slippage")}</label>
              <input defaultValue="0.05%" />
            </div>
            <div className="fg" style={{ justifyContent: "flex-end" }}>
              <button className="btn btn-primary" onClick={() => ui.toast(t("回测任务已提交 · 运行中"))}>
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M5 3l14 9-14 9z" />
                </svg>
                {t("运行回测")}
              </button>
            </div>
          </div>
        </div>

        {/* task list */}
        <div className="panel card" data-rise data-order={2} style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>{t("Recent Tasks · 回测任务")}</h3>
            <span className="tiny muted">{t("选择任务查看结果")}</span>
          </div>
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("策略")}</th>
                <th>{t("交易对")}</th>
                <th>{t("周期")}</th>
                <th>{t("区间")}</th>
                <th>{t("状态")}</th>
                <th className="mono">{t("收益")}</th>
                <th className="mono">{t("回撤")}</th>
                <th className="mono">Sharpe</th>
              </tr>
            </thead>
            <tbody>
              <tr className="row-hover sel-row" style={{ background: "rgba(94,234,212,.05)" }}>
                <td className="sym">Trend EMA RSI V1</td>
                <td>BTC/USDT</td>
                <td>1h</td>
                <td className="tiny">2025-01 → 2026-06</td>
                <td>
                  <span className="badge badge-run" style={{ height: 22 }}>
                    <span className="dot" />
                    {t("完成")}
                  </span>
                </td>
                <td className="mono pos">+23.8%</td>
                <td className="mono">-9.1%</td>
                <td className="mono">1.84</td>
              </tr>
              <tr className="row-hover">
                <td className="sym">RSI Bollinger</td>
                <td>ETH/USDT</td>
                <td>15m</td>
                <td className="tiny">2025-06 → 2026-06</td>
                <td>
                  <span className="badge badge-run" style={{ height: 22 }}>
                    <span className="dot" />
                    {t("完成")}
                  </span>
                </td>
                <td className="mono pos">+11.2%</td>
                <td className="mono">-5.4%</td>
                <td className="mono">1.52</td>
              </tr>
              <tr className="row-hover">
                <td className="sym">Donchian Breakout</td>
                <td>{t("多币种")}</td>
                <td>4h</td>
                <td className="tiny">2024-06 → 2026-06</td>
                <td>
                  <span className="badge badge-dry" style={{ height: 22 }}>
                    <span className="dot" />
                    {t("运行中")}
                  </span>
                </td>
                <td className="mono muted">—</td>
                <td className="mono muted">—</td>
                <td className="mono muted">—</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* results */}
        <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr", marginBottom: 18 }}>
          <div className="panel card" data-rise data-order={3}>
            <div className="card-head">
              <h3>Equity &amp; Drawdown · Trend EMA RSI V1 · BTC/USDT</h3>
            </div>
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
              areaD="M0,180 L60,172 L120,184 L180,150 L240,160 L300,124 L360,138 L420,96 L480,110 L540,70 L600,84 L660,48 L720,34 L720,220 L0,220 Z"
              lineD="M0,180 L60,172 L120,184 L180,150 L240,160 L300,124 L360,138 L420,96 L480,110 L540,70 L600,84 L660,48 L720,34"
              lineColor="#5EEAD4"
              lineWidth={2.5}
            />
            <div className="divider" style={{ margin: "6px 0 12px" }} />
            <DrawChart
              viewBox="0 0 720 70"
              height={60}
              gradId="bdf"
              gradStops={[
                { offset: "0", color: "#F59E0B", opacity: "0" },
                { offset: "1", color: "#F59E0B", opacity: ".22" },
              ]}
              areaD="M0,4 L90,12 L180,8 L270,30 L360,18 L450,46 L540,24 L630,14 L720,8 L720,0 L0,0 Z"
              lineD="M0,4 L90,12 L180,8 L270,30 L360,18 L450,46 L540,24 L630,14 L720,8"
              lineColor="#F59E0B"
              lineWidth={2}
            />
          </div>

          {/* AI review */}
          <div className="panel card" data-rise data-order={3}>
            <div className="card-head">
              <h3>{t("AI Review · 回测复盘")}</h3>
              <span className="badge badge-dry" style={{ height: 22 }}>
                <span className="dot" />
                TradingAgents
              </span>
            </div>
            <p style={{ fontSize: "13.5px", color: "var(--text-dim)", lineHeight: 1.7 }}>
              {t("该策略收益主要来自 ")}<b style={{ color: "var(--text)" }}>{t("BTC/USDT 的趋势行情")}</b>{t("；在 2025Q3 震荡区间出现连续亏损，回撤集中于横盘阶段。")}
            </p>
            <div className="kv">
              <span className="k">{t("优势")}</span>
              <span className="v pos">{t("趋势捕捉强")}</span>
            </div>
            <div className="kv">
              <span className="k">{t("弱点")}</span>
              <span className="v" style={{ color: "var(--warn)" }}>
                {t("震荡区间连亏")}
              </span>
            </div>
            <div className="kv">
              <span className="k">{t("建议")}</span>
              <span className="v" style={{ color: "var(--brand)" }}>
                {t("加波动率过滤")}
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
              {t("建议加入")}<b style={{ color: "var(--text)" }}>{t("波动率过滤")}</b>{t("与")}<b style={{ color: "var(--text)" }}>{t("冷却机制")}</b>{t("，在 ADX < 20 时暂停开仓，可降低约 30% 横盘回撤。")}
            </div>
          </div>
        </div>

        {/* metrics */}
        <div className="panel card" data-rise data-order={4} style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>{t("Performance Metrics · 绩效指标")}</h3>
          </div>
          <div className="bt-metrics">
            <div className="bt-m">
              <div className="k">{t("Total Return 总收益")}</div>
              <div className="v pos">+23.8%</div>
            </div>
            <div className="bt-m">
              <div className="k">{t("CAGR 年化")}</div>
              <div className="v pos">+16.9%</div>
            </div>
            <div className="bt-m">
              <div className="k">{t("Max Drawdown 回撤")}</div>
              <div className="v" style={{ color: "var(--warn)" }}>
                -9.1%
              </div>
            </div>
            <div className="bt-m">
              <div className="k">Sharpe Ratio</div>
              <div className="v">1.84</div>
            </div>
            <div className="bt-m">
              <div className="k">{t("Win Rate 胜率")}</div>
              <div className="v">57.3%</div>
            </div>
            <div className="bt-m">
              <div className="k">{t("Profit Factor 盈亏比")}</div>
              <div className="v">1.92</div>
            </div>
            <div className="bt-m">
              <div className="k">{t("Avg Duration 持仓")}</div>
              <div className="v">6.4h</div>
            </div>
            <div className="bt-m">
              <div className="k">{t("Trades 交易次数")}</div>
              <div className="v">428</div>
            </div>
          </div>
        </div>

        {/* daily heatmap + pair breakdown */}
        <div className="grid" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
          <div className="panel card" data-rise data-order={5}>
            <div className="card-head">
              <h3>{t("Daily Returns · 每日收益热力图")}</h3>
              <span className="tiny muted">{t("近 60 个交易日")}</span>
            </div>
            <div className="dret">
              {dailyCells.map((c, i) => (
                <i key={i} style={{ background: c.bg }} title={c.title} />
              ))}
            </div>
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
              <span>{t("亏损")}</span>
              <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(239,68,68,.4)" }} />
              <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(148,163,184,.12)" }} />
              <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(34,197,94,.45)" }} />
              <span>{t("盈利")}</span>
            </div>
          </div>
          <div className="panel card" data-rise data-order={5}>
            <div className="card-head">
              <h3>{t("Pair Breakdown · 交易对收益")}</h3>
            </div>
            <div>
              {PAIRS.map((p) => {
                const pct = (Math.abs(p.value) / PAIR_MAX_ABS) * 50;
                const col = p.value >= 0 ? "var(--success)" : "var(--danger)";
                const left = p.value >= 0 ? "50%" : `${50 - pct}%`;
                return (
                  <div className="pair-bar" key={p.name}>
                    <span className="pn">{p.name}</span>
                    <span className="track">
                      <i style={{ left, width: `${pct}%`, background: col }} />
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
          </div>
        </div>

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={6}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("回测结果不代表未来收益，且可能受过拟合、手续费与滑点假设影响。请勿仅凭回测表现切换实盘。")}
          </p>
        </div>
      </div>
    </>
  );
}
