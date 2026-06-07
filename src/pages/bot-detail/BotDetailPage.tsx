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

type IconName = "arrowLeft" | "arrowRight" | "pause" | "restart" | "stop" | "btc" | "trendUp";

const iconPaths: Record<IconName, ReactNode> = {
  arrowLeft: <path d="M15 18l-6-6 6-6M9 12h12" />,
  arrowRight: <path d="M9 18l6-6-6-6M3 12h12" />,
  pause: <path d="M8 5v14M16 5v14" />,
  restart: <path d="M3 12a9 9 0 1 0 3-6.7M3 4v6h6" />,
  stop: <path d="M7 7h10v10H7z" />,
  btc: (
    <>
      <path d="M10 5v14M14 5v14" />
      <path d="M8 7h6a2.5 2.5 0 0 1 0 5H8V7Z" />
      <path d="M8 12h7a2.5 2.5 0 0 1 0 5H8v-5Z" />
    </>
  ),
  trendUp: <path d="M4 16l5-5 4 4 7-8M15 7h5v5" />,
};

function InlineIcon({ name }: { name: IconName }) {
  return (
    <svg className="inline-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9}>
      {iconPaths[name]}
    </svg>
  );
}

/** 顶栏右侧：Dry-run 模拟盘标记。 */
function TopbarRight() {
  const t = useT();
  return (
    <span className="mode-pill mode-dry">
      <span className="dot" />
      <span>{t("botDetail.modeDry")}</span>
    </span>
  );
}

/** 顶栏标题块：返回链接 + 标题。 */
function TopbarTitle() {
  const t = useT();
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Link className="tiny" to="/bots" style={{ color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 5 }}>
        <InlineIcon name="arrowLeft" />
        {t("botDetail.backToBots")}
      </Link>
      <span>{t("botDetail.name")}</span>
    </span>
  );
}

/** 头部：图标 + 名称 + 状态徽标 + 控制按钮（暂停/重启/紧急停止）。 */
function BotHeader() {
  const ui = useUI();
  const t = useT();
  return (
    <div className="bot-header" data-rise data-order={1}>
      <div className="bh-ico">
        <InlineIcon name="btc" />
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h1 style={{ fontSize: 23 }}>{t("botDetail.name")}</h1>
          <Badge variant="run">{t("status.running")}</Badge>
          <Badge variant="dry">{t("botDetail.modeDry")}</Badge>
        </div>
        <div className="tiny muted" style={{ marginTop: 5 }}>
          {t("botDetail.headerMeta")}
        </div>
      </div>
      <div className="ctl-btns">
        <button
          className="ctl"
          onClick={() =>
            ui.confirm({
              title: `${t("common.pause")} ${NAME}？`,
              body: t("botDetail.pauseBody"),
              okText: t("common.pause"),
              toast: `${NAME} ${t("botDetail.pausedToast")}`,
            })
          }
        >
          <InlineIcon name="pause" />
          {t("common.pause")}
        </button>
        <button
          className="ctl"
          onClick={() =>
            ui.confirm({
              title: `${t("botDetail.restart")} ${NAME}？`,
              body: t("botDetail.restartBody"),
              okText: t("botDetail.restart"),
              toast: `${NAME} ${t("botDetail.restartingToast")}`,
            })
          }
        >
          <InlineIcon name="restart" />
          {t("botDetail.restart")}
        </button>
        <button
          className="estop"
          onClick={() =>
            ui.confirm({
              title: `${t("botDetail.emergencyStop")} ${NAME}？`,
              body: t("botDetail.emergencyStopBody"),
              okText: t("botDetail.emergencyStop"),
              danger: true,
              toast: `${NAME} ${t("botDetail.emergencyStoppedToast")}`,
            })
          }
        >
          <InlineIcon name="stop" />
          {t("botDetail.emergencyStopFull")}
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
        <div style={{ fontWeight: 600, fontSize: 14 }}>{t("botDetail.liveBannerTitle")}</div>
        <div className="tiny muted" style={{ marginTop: 3 }}>
          {t("botDetail.liveBannerDesc")}
        </div>
      </div>
      <button
        className="btn btn-ghost btn-sm"
        onClick={() =>
          ui.confirm({
            title: t("botDetail.switchToLiveTitle"),
            body: t("botDetail.switchToLiveBody"),
            okText: t("botDetail.switchToLiveOk"),
            danger: true,
            toast: t("botDetail.switchSubmittedToast"),
          })
        }
      >
        {t("botDetail.switchToLive")}
        <InlineIcon name="arrowRight" />
      </button>
    </div>
  );
}

/** Overview 面板：指标卡 + 权益曲线 + 最近交易。 */
function OverviewPanel({ goTrades }: { goTrades: () => void }) {
  const t = useT();
  const longSide = t("signals.side.long");
  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.kpi.equity")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            $10,230
          </div>
          <div className="m-d">
            <span className="pos">+2.3%</span> {t("botDetail.today")}
          </div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.kpi.totalReturn")}</div>
          <div className="m-v pos" style={{ fontSize: 22 }}>
            +18.4%
          </div>
          <div className="m-d">{t("botDetail.kpi.since202512")}</div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.kpi.winRate")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            57%
          </div>
          <div className="m-d">{t("botDetail.kpi.tradeCount")}</div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.kpi.maxDrawdown")}</div>
          <div className="m-v" style={{ fontSize: 22, color: "var(--warn)" }}>
            -7.2%
          </div>
          <div className="m-d">{t("botDetail.kpi.peakEquity")}</div>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
        <div className="panel card">
          <div className="card-head">
            <h3>{t("botDetail.equityCurve")}</h3>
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
            <h3>{t("botDetail.recentTrades")}</h3>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT {longSide}</span>
            <span className="v pos">+1.8%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT {longSide}</span>
            <span className="v pos">+0.9%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT {longSide}</span>
            <span className="v neg">-1.2%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT {longSide}</span>
            <span className="v pos">+2.4%</span>
          </div>
          <div className="kv">
            <span className="k">BTC/USDT {longSide}</span>
            <span className="v pos">+0.6%</span>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 14 }} onClick={goTrades}>
            {t("botDetail.viewAllTrades")}
            <InlineIcon name="arrowRight" />
          </button>
        </div>
      </div>
    </>
  );
}

/** Trades 面板：交易记录表。 */
function TradesPanel() {
  const t = useT();
  const longSide = t("signals.side.long");
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.tradeHistory")}</h3>
        <span className="tiny muted">{t("botDetail.tradeStats")}</span>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("th.time")}</th>
            <th>{t("th.pair")}</th>
            <th>{t("th.side")}</th>
            <th className="mono">{t("botDetail.thEntry")}</th>
            <th className="mono">{t("botDetail.thExit")}</th>
            <th className="mono">{t("th.size")}</th>
            <th className="mono">{t("th.pnl")}</th>
            <th>{t("botDetail.thHoldTime")}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="row-hover">
            <td className="mono tiny">06-06 09:42</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
            <td className="mono">67,420</td>
            <td className="mono">68,610</td>
            <td className="mono">0.18</td>
            <td className="mono pos">+$214 (+1.8%)</td>
            <td className="tiny">5h 12m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-06 04:10</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
            <td className="mono">66,980</td>
            <td className="mono">67,580</td>
            <td className="mono">0.20</td>
            <td className="mono pos">+$120 (+0.9%)</td>
            <td className="tiny">3h 02m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-05 22:30</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
            <td className="mono">67,200</td>
            <td className="mono">66,390</td>
            <td className="mono">0.19</td>
            <td className="mono neg">-$154 (-1.2%)</td>
            <td className="tiny">2h 48m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-05 16:05</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
            <td className="mono">65,800</td>
            <td className="mono">67,380</td>
            <td className="mono">0.21</td>
            <td className="mono pos">+$332 (+2.4%)</td>
            <td className="tiny">6h 20m</td>
          </tr>
          <tr className="row-hover">
            <td className="mono tiny">06-05 09:18</td>
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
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
  const longSide = t("signals.side.long");
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.openPositions")}</h3>
        <span className="tiny muted">{t("botDetail.positionStats")}</span>
      </div>
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("th.pair")}</th>
            <th>{t("th.side")}</th>
            <th className="mono">{t("botDetail.thEntryPrice")}</th>
            <th className="mono">{t("botDetail.thMarkPrice")}</th>
            <th className="mono">{t("th.size")}</th>
            <th className="mono">{t("botDetail.thValue")}</th>
            <th className="mono">{t("botDetail.thUnrealized")}</th>
            <th>{t("botDetail.thStopLoss")}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="row-hover">
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
            <td className="mono">67,420</td>
            <td className="mono">68,610</td>
            <td className="mono">0.32</td>
            <td className="mono">$21,955</td>
            <td className="mono pos">+$380 (+1.8%)</td>
            <td className="mono tiny">63,375</td>
          </tr>
          <tr className="row-hover">
            <td className="sym">BTC/USDT</td>
            <td className="pos">{longSide}</td>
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
      title: t("botDetail.editParamsTitle"),
      subtitle: t("botDetail.editParamsSubtitle"),
      tone: "warn",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg">
            <label>{t("botDetail.param.stakeAmount")}</label>
            <input defaultValue="1000" />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.maxOpenTrades")}</label>
            <input defaultValue="3" />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.stoplossPct")}</label>
            <input defaultValue="-6" />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.trailingStopPct")}</label>
            <input defaultValue="1.5" />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.timeframe")}</label>
            <select defaultValue="15m">
              <option>15m</option>
              <option>5m</option>
              <option>1h</option>
            </select>
          </div>
          <div className="fg">
            <label>{t("botDetail.param.tradeMode")}</label>
            <select defaultValue="Futures">
              <option value="Futures">{t("botDetail.mode.futures")}</option>
              <option value="Spot">{t("botDetail.mode.spot")}</option>
            </select>
          </div>
        </div>
      ),
      buttons: [{ label: t("common.cancel") }, { label: t("botDetail.saveParams"), primary: true, onClick: () => ui.toast(t("botDetail.paramsUpdatedToast"), "ok") }],
    });

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.strategyConfig")}</h3>
        <Badge variant="warn" height={24}>
          {t("botDetail.paramSecondConfirm")}
        </Badge>
      </div>
      <div className="param-grid2">
        <div className="param">
          <div className="pk">{t("botDetail.param.strategy")}</div>
          <div className="pv" style={{ fontSize: 13 }}>
            TrendV1
          </div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.timeframe")}</div>
          <div className="pv">15m</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.stakeCurrency")}</div>
          <div className="pv">USDT</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.stakeAmount")}</div>
          <div className="pv">1,000</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.maxOpenTrades")}</div>
          <div className="pv">3</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.tradeMode")}</div>
          <div className="pv" style={{ fontSize: 13 }}>
            {t("botDetail.mode.futures")}
          </div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.stoploss")}</div>
          <div className="pv">-6%</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.trailingStop")}</div>
          <div className="pv">1.5%</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.protection")}</div>
          <div className="pv" style={{ fontSize: 13 }}>
            {t("botDetail.protectionVal")}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button className="btn btn-ghost btn-sm" onClick={openEdit}>
          {t("botDetail.editParams")}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={goSettings}>
          {t("botDetail.advanced")}
          <InlineIcon name="arrowRight" />
        </button>
      </div>
    </div>
  );
}

/** AI Insights 面板：投研摘要 + 信号一致性。 */
function AiPanel() {
  const t = useT();
  const longSide = t("signals.side.long");
  return (
    <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("botDetail.aiSummary")}</h3>
          <Badge variant="dry" height={22}>
            TradingAgents
          </Badge>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "6px 0 14px", borderBottom: "1px solid var(--line)" }}>
          <div className="trend-label">
            {t("botDetail.trendUp")}
            <InlineIcon name="trendUp" />
          </div>
          <div className="tiny muted">{t("botDetail.aiAligned")}</div>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--text-dim)", lineHeight: 1.7, marginTop: 12 }}>
          {t("botDetail.aiBody")}
        </p>
        <Link className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 14 }} to="/ai-research">
          {t("botDetail.openFullReport")}
          <InlineIcon name="arrowRight" />
        </Link>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("botDetail.signalAlignment")}</h3>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.aiRecommendation")}</span>
          <span className="v" style={{ color: "var(--brand)" }}>
            {t("status.watch")} · 72%
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.strategySignal")}</span>
          <span className="v pos">{longSide}</span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.botCurrentSide")}</span>
          <span className="v pos">
            {longSide} · {t("botDetail.aligned")}
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.riskLevel")}</span>
          <span className="v" style={{ color: "var(--warn)" }}>
            {t("strategy.riskMed")}
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.suggestedAction")}</span>
          <span className="v">{t("botDetail.holdWatch")}</span>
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
        <h3>{t("botDetail.botRisk")}</h3>
        <Badge variant="run" height={22}>
          {t("status.normal")}
        </Badge>
      </div>
      <div className="risk-row">
        <span className="rl">{t("botDetail.dailyLoss")}</span>
        <Meter width="40%" color="var(--success)" />
        <span className="rv">1.2% / 3%</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("botDetail.maxDrawdown")}</span>
        <Meter width="62%" color="var(--warn)" />
        <span className="rv">6.2% / 10%</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("botDetail.singleExposure")}</span>
        <Meter width="82%" color="var(--warn)" />
        <span className="rv">4.1% / 5%</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("botDetail.losingStreak")}</span>
        <Meter width="33%" color="var(--success)" />
        <span className="rv">1 / 3</span>
      </div>
      <div className="risk-row">
        <span className="rl">{t("botDetail.leverage")}</span>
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
        <h3>{t("botDetail.logs")}</h3>
        <Seg options={[t("common.all"), t("botDetail.logTrade"), t("botDetail.logError")]} />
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
        <span className="t">2026-06-05 23:48:11</span> <span className="i">INFO</span> Trailing stop updated - 63,375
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
          <h3>{t("botDetail.botSettings")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.telegramNotify")}</div>
            <div className="sr-d">{t("botDetail.telegramDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.autoHalt")}</div>
            <div className="sr-d">{t("botDetail.autoHaltDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.aiSignalFilter")}</div>
            <div className="sr-d">{t("botDetail.aiSignalFilterDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.allowLive")}</div>
            <div className="sr-d">{t("botDetail.allowLiveDesc")}</div>
          </div>
          <Switch />
        </div>
      </div>
      <div className="panel card" style={{ borderColor: "rgba(239,68,68,.25)" }}>
        <div className="card-head">
          <h3 style={{ color: "#FCA5A5" }}>{t("botDetail.dangerZone")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.deleteBot")}</div>
            <div className="sr-d">{t("botDetail.deleteBotDesc")}</div>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={() =>
              ui.confirm({
                title: `${t("common.delete")} ${NAME}？`,
                body: t("botDetail.deleteBotDesc"),
                okText: t("common.delete"),
                danger: true,
                toast: `${NAME} ${t("botDetail.deletedToast")}`,
              })
            }
          >
            {t("botDetail.deleteBot")}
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

  // 页内 tab 状态自管：面板内按钮可直接 setTab 跳转。
  const [tab, setTab] = useState("overview");

  const items: TabItem[] = [
    { key: "overview", label: t("botDetail.tab.overview"), content: <OverviewPanel goTrades={() => setTab("trades")} /> },
    { key: "trades", label: t("botDetail.tab.trades"), content: <TradesPanel /> },
    {
      key: "positions",
      label: (
        <>
          {t("botDetail.tab.positions")} <span className="pt-badge">2</span>
        </>
      ),
      content: <PositionsPanel />,
    },
    { key: "config", label: t("botDetail.tab.config"), content: <ConfigPanel goSettings={() => setTab("settings")} /> },
    { key: "ai", label: t("botDetail.tab.ai"), content: <AiPanel /> },
    { key: "risk", label: t("botDetail.tab.risk"), content: <RiskPanel /> },
    { key: "logs", label: t("botDetail.tab.logs"), content: <LogsPanel /> },
    { key: "settings", label: t("botDetail.tab.settings"), content: <SettingsPanel /> },
  ];

  return (
    <>
      <Topbar title={<TopbarTitle />} subtitle={t("botDetail.subtitle")} right={<TopbarRight />} />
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
