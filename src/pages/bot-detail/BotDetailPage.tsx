import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { Badge } from "@/components/Badge";
import { Seg } from "@/components/Seg";
import { Switch } from "@/components/Switch";
import { Meter } from "@/components/Meter";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import "@/pages/bot-detail/bot-detail.css";

/** 页内 tab 项（本页自管状态，便于面板内按钮跨 tab 跳转）。 */
interface TabItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
}

const NAME = "BTC Trend Bot";

/** 顶栏右侧：Dry-run 模拟盘标记。 */
function TopbarRight() {
  const t = useT();
  return (
    <span className="mode-pill mode-dry">
      <span className="dot" />
      <span>{t("Dry-run 模拟盘")}</span>
    </span>
  );
}

/** 顶栏标题块：← Bots 返回链接 + 标题。 */
function TopbarTitle() {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Link className="tiny" to="/bots" style={{ color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 5 }}>
        ← Bots
      </Link>
      <span>BTC Trend Bot</span>
    </span>
  );
}

/** 头部：图标 + 名称 + 状态徽标 + 控制按钮（暂停/重启/紧急停止）。 */
function BotHeader() {
  const ui = useUI();
  const t = useT();
  return (
    <div className="bot-header" data-rise data-order={1}>
      <div className="bh-ico">₿</div>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h1 style={{ fontSize: 23 }}>BTC Trend Bot</h1>
          <Badge variant="run">Running</Badge>
          <Badge variant="dry">Dry-run</Badge>
        </div>
        <div className="tiny muted" style={{ marginTop: 5 }}>
          TrendV1 · Binance Futures · 15m · Stake 1,000 USDT · Max 3 trades
        </div>
      </div>
      <div className="ctl-btns">
        <button
          className="ctl"
          onClick={() =>
            ui.confirm({
              title: `${t("暂停")} ${NAME}？`,
              body: t("将暂停该机器人，当前持仓保持不变，可随时恢复。"),
              okText: t("暂停"),
              toast: `${NAME} ${t("已暂停")}`,
            })
          }
        >
          ⏸ {t("暂停")}
        </button>
        <button
          className="ctl"
          onClick={() =>
            ui.confirm({
              title: `${t("重启")} ${NAME}？`,
              body: t("将重启该机器人容器，短暂中断后恢复运行。"),
              okText: t("重启"),
              toast: `${NAME} ${t("正在重启")}`,
            })
          }
        >
          ↻ {t("重启")}
        </button>
        <button
          className="estop"
          onClick={() =>
            ui.confirm({
              title: `${t("紧急停止")} ${NAME}？`,
              body: t("将立即停止该机器人并挂起全部持仓与挂单。紧急停止用于风险事件，请确认。"),
              okText: t("紧急停止"),
              danger: true,
              toast: `${NAME} ${t("已紧急停止")}`,
            })
          }
        >
          ⏹ {t("Emergency Stop 紧急停止")}
        </button>
      </div>
    </div>
  );
}

/** Dry-run 实盘切换提示横幅。 */
function LiveBanner() {
  const ui = useUI();
  const t = useT();
  return (
    <div className="live-banner" data-rise data-order={2} style={{ marginBottom: 18 }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FCA5A5" strokeWidth={1.9}>
        <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{t("当前为 Dry-run 模拟盘 · 切换实盘需强确认")}</div>
        <div className="tiny muted" style={{ marginTop: 3 }}>
          {t("需完成至少一次回测、通过风控检查、确认 API 权限与风险声明后方可开启 Live Mode。")}
        </div>
      </div>
      <button
        className="btn btn-ghost btn-sm"
        onClick={() =>
          ui.confirm({
            title: t("切换到实盘 Live Mode？"),
            body: t("实盘将产生真实订单与资金风险。需完成回测、通过风控检查并确认风险声明后方可开启。"),
            okText: t("我已知晓，切换实盘"),
            danger: true,
            toast: t("已提交实盘切换 · 等待风控与 2FA 确认"),
          })
        }
      >
        {t("切换实盘 →")}
      </button>
    </div>
  );
}

/** Overview 面板：指标卡 + 权益曲线 + 最近交易。 */
function OverviewPanel({ goTrades }: { goTrades: () => void }) {
  const t = useT();
  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">Bot Equity</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            $10,230
          </div>
          <div className="m-d">
            <span className="pos">+2.3%</span> {t("今日")}
          </div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">Total Return</div>
          <div className="m-v pos" style={{ fontSize: 22 }}>
            +18.4%
          </div>
          <div className="m-d">since 2025-12</div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">Win Rate</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            57%
          </div>
          <div className="m-d">128 trades</div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">Max DD</div>
          <div className="m-v" style={{ fontSize: 22, color: "var(--warn)" }}>
            -7.2%
          </div>
          <div className="m-d">peak $10,540</div>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
        <div className="panel card">
          <div className="card-head">
            <h3>{t("Equity Curve · 权益曲线")}</h3>
            <Seg options={["1D", "7D", "30D"]} defaultIndex={1} />
          </div>
          <svg viewBox="0 0 720 200" preserveAspectRatio="none" style={{ width: "100%", height: 190 }}>
            <defs>
              <linearGradient id="ef" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5EEAD4" stopOpacity=".22" />
                <stop offset="1" stopColor="#5EEAD4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g stroke="rgba(148,163,184,.08)">
              <line x1="0" y1="50" x2="720" y2="50" />
              <line x1="0" y1="100" x2="720" y2="100" />
              <line x1="0" y1="150" x2="720" y2="150" />
            </g>
            <path
              data-area
              d="M0,160 L80,150 L160,162 L240,128 L320,140 L400,104 L480,118 L560,76 L640,90 L720,50 L720,200 L0,200 Z"
              fill="url(#ef)"
              opacity="0"
            />
            <path
              data-draw
              d="M0,160 L80,150 L160,162 L240,128 L320,140 L400,104 L480,118 L560,76 L640,90 L720,50"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="panel card">
          <div className="card-head">
            <h3>{t("Recent Trades · 最近交易")}</h3>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT Long</span>
            <span className="v pos">+1.8%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT Long</span>
            <span className="v pos">+0.9%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT Long</span>
            <span className="v neg">-1.2%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT Long</span>
            <span className="v pos">+2.4%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT Long</span>
            <span className="v pos">+0.6%</span>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 14 }} onClick={goTrades}>
            {t("查看全部交易 →")}
          </button>
        </div>
      </div>
    </>
  );
}

/** Trades 面板：交易记录表。 */
function TradesPanel() {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("Trade History · 交易记录")}</h3>
        <span className="tiny muted">{t("128 笔 · 胜率 57%")}</span>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("时间")}</th>
            <th>{t("交易对")}</th>
            <th>{t("方向")}</th>
            <th className="mono">{t("开仓")}</th>
            <th className="mono">{t("平仓")}</th>
            <th className="mono">{t("数量")}</th>
            <th className="mono">{t("盈亏")}</th>
            <th>{t("持仓时长")}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="row-hover">
            <td className="mono tiny">06-06 09:42</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">67,420</td>
            <td className="mono">68,610</td>
            <td className="mono">0.18</td>
            <td className="mono pos">+$214 (+1.8%)</td>
            <td className="tiny">5h 12m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-06 04:10</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">66,980</td>
            <td className="mono">67,580</td>
            <td className="mono">0.20</td>
            <td className="mono pos">+$120 (+0.9%)</td>
            <td className="tiny">3h 02m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-05 22:30</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">67,200</td>
            <td className="mono">66,390</td>
            <td className="mono">0.19</td>
            <td className="mono neg">-$154 (-1.2%)</td>
            <td className="tiny">2h 48m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-05 16:05</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">65,800</td>
            <td className="mono">67,380</td>
            <td className="mono">0.21</td>
            <td className="mono pos">+$332 (+2.4%)</td>
            <td className="tiny">6h 20m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-05 09:18</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">66,100</td>
            <td className="mono">66,500</td>
            <td className="mono">0.20</td>
            <td className="mono pos">+$80 (+0.6%)</td>
            <td className="tiny">4h 05m</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Positions 面板：当前持仓表。 */
function PositionsPanel() {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("Open Positions · 当前持仓")}</h3>
        <span className="tiny muted">{t("2 个 · 敞口 $30,874")}</span>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("交易对")}</th>
            <th>{t("方向")}</th>
            <th className="mono">{t("开仓价")}</th>
            <th className="mono">{t("当前价")}</th>
            <th className="mono">{t("数量")}</th>
            <th className="mono">{t("价值")}</th>
            <th className="mono">{t("未实现")}</th>
            <th>{t("止损")}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="row-hover">
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">67,420</td>
            <td className="mono">68,610</td>
            <td className="mono">0.32</td>
            <td className="mono">$21,955</td>
            <td className="mono pos">+$380 (+1.8%)</td>
            <td className="mono tiny">63,375</td>
          </tr>
          <tr className="row-hover">
            <td className="sym">BTC/USDT</td>
            <td className="pos">Long</td>
            <td className="mono">68,050</td>
            <td className="mono">68,610</td>
            <td className="mono">0.13</td>
            <td className="mono">$8,919</td>
            <td className="mono pos">+$73 (+0.8%)</td>
            <td className="mono tiny">63,967</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Strategy Config 面板：参数网格 + 编辑/高级设置。 */
function ConfigPanel({ goSettings }: { goSettings: () => void }) {
  const ui = useUI();
  const t = useT();
  const openEdit = () =>
    ui.modal({
      title: t("编辑策略参数"),
      subtitle: t("参数修改影响实盘行为 · 需二次确认"),
      tone: "warn",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg">
            <label>Stake Amount</label>
            <input defaultValue="1000" />
          </div>
          <div className="fg">
            <label>Max Open Trades</label>
            <input defaultValue="3" />
          </div>
          <div className="fg">
            <label>Stoploss %</label>
            <input defaultValue="-6" />
          </div>
          <div className="fg">
            <label>Trailing Stop %</label>
            <input defaultValue="1.5" />
          </div>
          <div className="fg">
            <label>Timeframe</label>
            <select defaultValue="15m">
              <option>15m</option>
              <option>5m</option>
              <option>1h</option>
            </select>
          </div>
          <div className="fg">
            <label>Trade Mode</label>
            <select defaultValue="Futures">
              <option>Futures</option>
              <option>Spot</option>
            </select>
          </div>
        </div>
      ),
      buttons: [{ label: t("取消") }, { label: t("保存参数"), primary: true, onClick: () => ui.toast(t("策略参数已更新"), "ok") }],
    });

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("Strategy Config · 策略配置")}</h3>
        <Badge variant="warn" height={24}>
          {t("参数修改需二次确认")}
        </Badge>
      </div>
      <div className="param-grid2">
        <div className="param">
          <div className="pk">Strategy</div>
          <div className="pv" style={{ fontSize: 13 }}>
            TrendV1
          </div>
        </div>
        <div className="param">
          <div className="pk">Timeframe</div>
          <div className="pv">15m</div>
        </div>
        <div className="param">
          <div className="pk">Stake Currency</div>
          <div className="pv">USDT</div>
        </div>
        <div className="param">
          <div className="pk">Stake Amount</div>
          <div className="pv">1,000</div>
        </div>
        <div className="param">
          <div className="pk">Max Open Trades</div>
          <div className="pv">3</div>
        </div>
        <div className="param">
          <div className="pk">Trade Mode</div>
          <div className="pv" style={{ fontSize: 13 }}>
            Futures
          </div>
        </div>
        <div className="param">
          <div className="pk">Stoploss</div>
          <div className="pv">-6%</div>
        </div>
        <div className="param">
          <div className="pk">Trailing Stop</div>
          <div className="pv">1.5%</div>
        </div>
        <div className="param">
          <div className="pk">Protection</div>
          <div className="pv" style={{ fontSize: 13 }}>
            {t("冷却 / 回撤")}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button className="btn btn-ghost btn-sm" onClick={openEdit}>
          {t("编辑参数")}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={goSettings}>
          {t("高级设置 →")}
        </button>
      </div>
    </div>
  );
}

/** AI Insights 面板：投研摘要 + 信号一致性。 */
function AiPanel() {
  const t = useT();
  return (
    <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("AI Summary · 投研摘要")}</h3>
          <Badge variant="dry" height={22}>
            TradingAgents
          </Badge>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "6px 0 14px", borderBottom: "1px solid var(--line)" }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 24, color: "var(--brand)" }}>Trend ↑</div>
          <div className="tiny muted">{t("该 Bot 当前持仓与 AI 趋势判断一致，建议维持。")}</div>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--text-dim)", lineHeight: 1.7, marginTop: 12 }}>
          {t("BTC 维持上升趋势，动量短期走弱。当前 Bot 持仓方向与 AI 判断一致；若价格跌破 66,500，建议触发止损并暂停新开仓。")}
        </p>
        <Link className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 14 }} to="/ai-research">
          {t("打开完整报告 →")}
        </Link>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("Signal Alignment · 信号一致性")}</h3>
        </div>
        <div className="kv">
          <span className="k">{t("AI 综合建议")}</span>
          <span className="v" style={{ color: "var(--brand)" }}>
            Watch · 72%
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("策略信号")}</span>
          <span className="v pos">Long</span>
        </div>
        <div className="kv">
          <span className="k">{t("Bot 当前方向")}</span>
          <span className="v pos">Long ✓ {t("一致")}</span>
        </div>
        <div className="kv">
          <span className="k">{t("风险等级")}</span>
          <span className="v" style={{ color: "var(--warn)" }}>
            Medium
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("建议动作")}</span>
          <span className="v">{t("维持 · 关注 66.5K")}</span>
        </div>
      </div>
    </div>
  );
}

/** Risk 面板：机器人风控各项限额条。 */
function RiskPanel() {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("Bot Risk · 机器人风控")}</h3>
        <Badge variant="run" height={22}>
          {t("正常")}
        </Badge>
      </div>
      <div className="risk-row">
        <span className="rl">{t("单日亏损")}</span>
        <Meter width="40%" color="var(--success)" />
        <span className="rv">1.2% / 3%</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("最大回撤")}</span>
        <Meter width="62%" color="var(--warn)" />
        <span className="rv">6.2% / 10%</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("单币种敞口")}</span>
        <Meter width="82%" color="var(--warn)" />
        <span className="rv">4.1% / 5%</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("连续亏损")}</span>
        <Meter width="33%" color="var(--success)" />
        <span className="rv">1 / 3</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("杠杆")}</span>
        <Meter width="33%" color="var(--success)" />
        <span className="rv">1x / 3x</span>
      </div>
    </div>
  );
}

/** Logs 面板：Freqtrade 原始日志。 */
function LogsPanel() {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("Freqtrade Logs · 原始日志")}</h3>
        <Seg options={[t("全部"), "Trade", "Error"]} />
      </div>
      <pre className="log">
        <span className="t">2026-06-06 10:30:02</span> <span className="i">INFO</span> Bot heartbeat OK · open_trades=2{"\n"}
        <span className="t">2026-06-06 10:28:41</span> <span className="ok">TRADE</span> Entry filled BTC/USDT long 0.13 @ 68,050{"\n"}
        <span className="t">2026-06-06 10:28:40</span> <span className="i">INFO</span> Signal confirmed by risk check · approved{"\n"}
        <span className="t">2026-06-06 09:42:18</span> <span className="ok">TRADE</span> Exit filled BTC/USDT long 0.18 @ 68,610 (+1.8%){"\n"}
        <span className="t">2026-06-06 09:30:00</span> <span className="i">INFO</span> Strategy populate_entry_trend · 1 candidate{"\n"}
        <span className="t">2026-06-06 08:15:33</span> <span className="w">WARN</span> Volatility above threshold · position size reduced{"\n"}
        <span className="t">2026-06-06 06:10:02</span> <span className="ok">TRADE</span> Entry filled BTC/USDT long 0.20 @ 66,980{"\n"}
        <span className="t">2026-06-06 02:00:00</span> <span className="i">INFO</span> Daily report generated · PnL +0.9%{"\n"}
        <span className="t">2026-06-05 23:48:11</span> <span className="i">INFO</span> Trailing stop updated → 63,375
      </pre>
    </div>
  );
}

/** Settings 面板：开关设置 + 危险操作。 */
function SettingsPanel() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("Bot Settings · 设置")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("Telegram 通知")}</div>
            <div className="sr-d">{t("订单成交、止损触发、每日报告推送到 Telegram。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("异常自动停机")}</div>
            <div className="sr-d">{t("API 异常或交易所延迟时自动停止 Bot。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("AI 信号过滤")}</div>
            <div className="sr-d">{t("仅在 AI 信号置信度 ≥ 0.65 时允许开仓。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("允许实盘 Live Mode")}</div>
            <div className="sr-d">{t("需完成回测、风控检查并二次确认。当前未启用。")}</div>
          </div>
          <Switch />
        </div>
      </div>
      <div className="panel card" style={{ borderColor: "rgba(239,68,68,.25)" }}>
        <div className="card-head">
          <h3 style={{ color: "#FCA5A5" }}>{t("Danger Zone · 危险操作")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("删除 Bot")}</div>
            <div className="sr-d">{t("将停止容器并永久删除该 Bot 的配置与数据，操作不可撤销。")}</div>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={() =>
              ui.confirm({
                title: `${t("删除")} ${NAME}？`,
                body: t("将停止容器并永久删除该 Bot 的配置与数据，操作不可撤销。"),
                okText: t("删除"),
                danger: true,
                toast: `${NAME} ${t("已删除")}`,
              })
            }
          >
            {t("删除 Bot")}
          </button>
        </div>
      </div>
    </>
  );
}

export function BotDetailPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  // 页内 tab 状态自管：面板内「查看全部交易 →」「高级设置 →」按钮可直接 setTab 跳转。
  const [tab, setTab] = useState("overview");

  const items: TabItem[] = [
    { key: "overview", label: "Overview", content: <OverviewPanel goTrades={() => setTab("trades")} /> },
    { key: "trades", label: "Trades", content: <TradesPanel /> },
    {
      key: "positions",
      label: (
        <>
          Positions <span className="pt-badge">2</span>
        </>
      ),
      content: <PositionsPanel />,
    },
    { key: "config", label: "Strategy Config", content: <ConfigPanel goSettings={() => setTab("settings")} /> },
    { key: "ai", label: "AI Insights", content: <AiPanel /> },
    { key: "risk", label: "Risk", content: <RiskPanel /> },
    { key: "logs", label: "Logs", content: <LogsPanel /> },
    { key: "settings", label: "Settings", content: <SettingsPanel /> },
  ];

  return (
    <>
      <Topbar title={<TopbarTitle />} subtitle={t("Bot ID: bot_7f3a · 容器 running")} right={<TopbarRight />} />
      <div className="content pg-bot-detail" ref={contentRef}>
        <BotHeader />
        <LiveBanner />

        <div className="ptabs" data-rise data-order={3}>
          {items.map((it) => (
            <button
              key={it.key}
              type="button"
              className={`ptab ${tab === it.key ? "on" : ""}`}
              onClick={() => setTab(it.key)}
            >
              {it.label}
            </button>
          ))}
        </div>

        <div data-rise data-order={4}>
          {items.map((it) => (
            <div key={it.key} className={`ptab-panel ${tab === it.key ? "on" : ""}`}>
              {it.content}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
