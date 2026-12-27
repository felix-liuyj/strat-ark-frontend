import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useBotConfirmation } from "@/pages/bots/useBotConfirmation";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { Badge } from "@/components/Badge";
import { Seg } from "@/components/Seg";
import { Switch } from "@/components/Switch";
import { Meter } from "@/components/Meter";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import {
  deleteBot,
  enableBotLive,
  getBot,
  getBotAiSummary,
  getBotLogs,
  getBotPositions,
  getBotRiskStatus,
  getBotTrades,
  listBots,
  restartBot,
  startBot,
  stopBot,
  updateBot,
  updateBotSettings,
} from "@/api/bots";
import type {
  BotAiSummary,
  BotDetail,
  BotLogEntry,
  BotPosition,
  BotRiskStatus,
  BotSettingsPayload,
  BotTrade,
  BotUpdatePayload,
} from "@/types/bots";
import "@/pages/bot-detail/bot-detail.css";

/** 页内 tab 项（本页自管状态，便于面板内按钮跨 tab 跳转）。 */
interface TabItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
}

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

/** 方向字符串（long / short / neutral）映射到 signals.* 文案，未知值原样返回。 */
function sideLabel(t: (key: string) => string, side: string): string {
  const key = side.toLowerCase();
  if (key === "long" || key === "short" || key === "neutral") return t(`signals.side.${key}`);
  return side;
}

/** 方向字符串映射到色彩类（多空/中性）。 */
function sideClass(side: string): string {
  const key = side.toLowerCase();
  if (key === "long") return "pos";
  if (key === "short") return "neg";
  return "muted";
}

/** 日志级别映射到 .log 内联色彩类（对应设计稿 t/i/ok/w/e）。 */
function logLevelClass(level: string): string {
  const key = level.toUpperCase();
  if (key === "TRADE") return "ok";
  if (key === "WARN" || key === "WARNING") return "w";
  if (key === "ERROR") return "e";
  return "i";
}

/** 顶栏右侧：运行模式标记（dry / live）。 */
function TopbarRight({ bot }: { bot: BotDetail | null }) {
  const t = useT();
  const live = bot?.runMode === "live";
  return (
    <span className={`mode-pill ${live ? "mode-live" : "mode-dry"}`}>
      <span className="dot" />
      <span>{bot?.runModeLabel ?? t(live ? "botDetail.modeLive" : "botDetail.modeDry")}</span>
    </span>
  );
}

/** 顶栏标题块：返回链接 + 机器人名称。 */
function TopbarTitle({ bot }: { bot: BotDetail | null }) {
  const t = useT();
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Link className="tiny" to="/bots" style={{ color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 5 }}>
        <InlineIcon name="arrowLeft" />
        {t("botDetail.backToBots")}
      </Link>
      <span>{bot?.name ?? t("botDetail.name")}</span>
    </span>
  );
}

/** 头部控制操作集合（确认 + 真实接口 + 成功 refetch + 失败 toast）。 */
interface ControlActions {
  busy: boolean;
  removing: boolean;
  pause: () => void;
  restart: () => void;
  start: () => void;
  emergencyStop: () => void;
  switchLive: () => void;
  saveParams: (payload: BotUpdatePayload) => Promise<boolean>;
  saveSettings: (payload: BotSettingsPayload) => void;
  remove: () => void;
}

/** 头部：图标 + 名称 + 状态徽标 + 控制按钮（暂停 / 重启 / 启动 / 紧急停止）。 */
function BotHeader({ bot, actions }: { bot: BotDetail; actions: ControlActions }) {
  const t = useT();
  const running = bot.status === "running";
  const live = bot.runMode === "live";
  const meta = [bot.strategyName, bot.exchangeName, bot.timeframe, `${bot.stakeAmount} ${bot.stakeCurrency}`, `≤ ${bot.maxOpenTrades}`]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="bot-header" data-rise data-order={1}>
      <div className="bh-ico">
        <InlineIcon name="btc" />
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h1 style={{ fontSize: 23 }}>{bot.name}</h1>
          <Badge variant={running ? "run" : "neutral"}>{t(actions.busy ? "bots.pending" : bot.status === "unknown" ? "bots.unknown" : running ? "status.running" : "status.stopped")}</Badge>
          <Badge variant={live ? "live" : "dry"}>{bot.runModeLabel}</Badge>
        </div>
        <div className="tiny muted" style={{ marginTop: 5 }}>
          {meta}
        </div>
      </div>
      <div className="ctl-btns">
        {bot.status !== "stopped" ? (
          <button className="ctl" disabled={actions.busy} onClick={actions.pause}>
            <InlineIcon name="pause" />
            {t("common.pause")}
          </button>
        ) : (
          <button className="ctl" disabled={actions.busy} onClick={actions.start}>
            <InlineIcon name="restart" />
            {t("common.start")}
          </button>
        )}
        <button className="ctl" disabled={actions.busy || !running} onClick={actions.restart}>
          <InlineIcon name="restart" />
          {t("botDetail.restart")}
        </button>
        <button className="estop" disabled={actions.busy} onClick={actions.emergencyStop}>
          <InlineIcon name="stop" />
          {t("botDetail.emergencyStopFull")}
        </button>
      </div>
    </div>
  );
}

/** Dry-run 实盘切换提示横幅（仅模拟盘且未开启实盘时展示）。 */
function LiveBanner({ actions }: { actions: ControlActions }) {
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
      <button className="btn btn-ghost btn-sm" disabled={actions.busy} onClick={actions.switchLive}>
        {t("botDetail.switchToLive")}
        <InlineIcon name="arrowRight" />
      </button>
    </div>
  );
}

/** 面板内统一的 loading / error / empty 占位。 */
function PanelState({ loading, error, empty }: { loading: boolean; error: string | null; empty?: boolean }) {
  const t = useT();
  return (
    <div className={`tiny ${error ? "neg" : "muted"}`} style={{ textAlign: "center", padding: "26px 0" }}>
      {loading ? t("common.loading") : error ? error : empty ? t("common.empty") : null}
    </div>
  );
}

/** Overview 面板：头部权益卡片（取自 BotDetail）+ 权益曲线（装饰）+ 最近交易（取自 trades）。 */
function OverviewPanel({ bot, botId, goTrades }: { bot: BotDetail; botId: number; goTrades: () => void }) {
  const t = useT();
  const { data, loading, error } = useApi<BotTrade[]>(() => getBotTrades(botId), [botId]);
  const recent = (data ?? []).slice(0, 5);
  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.kpi.equity")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            {bot.stakeAmount.toLocaleString()} {bot.stakeCurrency}
          </div>
          <div className="m-d">
            <span className={bot.todayPnlPct === null ? "muted" : bot.pnlPositive ? "pos" : "neg"}>{bot.todayPnlLabel}</span> {t("botDetail.today")}
          </div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.kpi.maxDrawdown")}</div>
          <div className="m-v" style={{ fontSize: 22, color: "var(--warn)" }}>
            {bot.maxDrawdownLimit}
          </div>
          <div className="m-d">{t("botDetail.param.maxOpenTrades")}: {bot.maxOpenTrades}</div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.param.maxOpenTrades")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            {bot.positions ?? "—"}
          </div>
          <div className="m-d">/ {bot.maxOpenTrades}</div>
        </div>
        <div className="panel metric" style={{ padding: 16 }}>
          <div className="m-k">{t("botDetail.param.maxPosition")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>
            {bot.maxPosition}
          </div>
          <div className="m-d">{t("botDetail.param.maxLeverage")}: {bot.maxLeverage}</div>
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
          {(loading || error || recent.length === 0) && <PanelState loading={loading} error={error} empty={recent.length === 0} />}
          {!loading &&
            !error &&
            recent.map((trade, index) => (
              <div className="kv" key={`${trade.pair}-${trade.closedAt}-${index}`}>
                <span className="k">
                  {trade.pair} {sideLabel(t, trade.side)}
                </span>
                <span className={`v ${trade.pnlPct >= 0 ? "pos" : "neg"}`}>
                  {trade.pnlPct >= 0 ? "+" : ""}
                  {trade.pnlPct}%
                </span>
              </div>
            ))}
          <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 14 }} onClick={goTrades}>
            {t("botDetail.viewAllTrades")}
            <InlineIcon name="arrowRight" />
          </button>
        </div>
      </div>
    </>
  );
}

/** Trades 面板：交易记录表（取自 getBotTrades）。 */
function TradesPanel({ botId }: { botId: number }) {
  const t = useT();
  const { data, loading, error } = useApi<BotTrade[]>(() => getBotTrades(botId), [botId]);
  const trades = data ?? [];
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.tradeHistory")}</h3>
        <span className="tiny muted">
          {trades.length} {t("botDetail.tradesUnit")}
        </span>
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
          {(loading || error || trades.length === 0) && (
            <tr>
              <td colSpan={8}>
                <PanelState loading={loading} error={error} empty={trades.length === 0} />
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            trades.map((trade, index) => (
              <tr className="row-hover" key={`${trade.pair}-${trade.closedAt}-${index}`}>
                <td className="mono tiny">{trade.closedAt || trade.openedAt}</td>
                <td className="sym">{trade.pair}</td>
                <td className={sideClass(trade.side)}>{sideLabel(t, trade.side)}</td>
                <td className="mono">{trade.openPrice.toLocaleString()}</td>
                <td className="mono">{trade.closePrice.toLocaleString()}</td>
                <td className="mono">{trade.amount}</td>
                <td className={`mono ${trade.pnlAmount >= 0 ? "pos" : "neg"}`}>
                  {trade.pnlAmount >= 0 ? "+" : ""}${trade.pnlAmount} ({trade.pnlPct >= 0 ? "+" : ""}
                  {trade.pnlPct}%)
                </td>
                <td className="tiny">{trade.duration}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

/** Positions 面板：当前持仓表（取自 getBotPositions）。 */
function PositionsPanel({ botId }: { botId: number }) {
  const t = useT();
  const { data, loading, error } = useApi<BotPosition[]>(() => getBotPositions(botId), [botId]);
  const positions = data ?? [];
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.openPositions")}</h3>
        <span className="tiny muted">
          {positions.length} {t("botDetail.positionsUnit")}
        </span>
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
          {(loading || error || positions.length === 0) && (
            <tr>
              <td colSpan={8}>
                <PanelState loading={loading} error={error} empty={positions.length === 0} />
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            positions.map((pos, index) => (
              <tr className="row-hover" key={`${pos.pair}-${index}`}>
                <td className="sym">{pos.pair}</td>
                <td className={sideClass(pos.side)}>{sideLabel(t, pos.side)}</td>
                <td className="mono">{pos.openPrice.toLocaleString()}</td>
                <td className="mono">{pos.currentPrice.toLocaleString()}</td>
                <td className="mono">{pos.amount}</td>
                <td className="mono">${pos.valueUsdt.toLocaleString()}</td>
                <td className={`mono ${pos.unrealizedPnlAmount >= 0 ? "pos" : "neg"}`}>
                  {pos.unrealizedPnlAmount >= 0 ? "+" : ""}${pos.unrealizedPnlAmount} ({pos.unrealizedPnlPct >= 0 ? "+" : ""}
                  {pos.unrealizedPnlPct}%)
                </td>
                <td className="mono tiny">{pos.stopLossPrice.toLocaleString()}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

/** Strategy Config 面板：参数网格（取自 BotDetail）+ 编辑参数（updateBot）/ 高级设置。 */
function ConfigPanel({ bot, actions, goSettings }: { bot: BotDetail; actions: ControlActions; goSettings: () => void }) {
  const ui = useUI();
  const t = useT();

  const openEdit = () => {
    let stakeAmount = String(bot.stakeAmount);
    let maxOpenTrades = String(bot.maxOpenTrades);
    let stoploss = bot.stoploss;
    let trailingStop = bot.trailingStop;
    let timeframe = bot.timeframe;
    let tradeMode = bot.tradeMode;
    ui.modal({
      title: t("botDetail.editParamsTitle"),
      subtitle: t("botDetail.editParamsSubtitle"),
      tone: "warn",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg">
            <label>{t("botDetail.param.stakeAmount")}</label>
            <input defaultValue={stakeAmount} onChange={(e) => (stakeAmount = e.target.value)} />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.maxOpenTrades")}</label>
            <input defaultValue={maxOpenTrades} onChange={(e) => (maxOpenTrades = e.target.value)} />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.stoplossPct")}</label>
            <input defaultValue={stoploss} onChange={(e) => (stoploss = e.target.value)} />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.trailingStopPct")}</label>
            <input defaultValue={trailingStop} onChange={(e) => (trailingStop = e.target.value)} />
          </div>
          <div className="fg">
            <label>{t("botDetail.param.timeframe")}</label>
            <select defaultValue={timeframe} onChange={(e) => (timeframe = e.target.value)}>
              <option value="15m">15m</option>
              <option value="5m">5m</option>
              <option value="1h">1h</option>
            </select>
          </div>
          <div className="fg">
            <label>{t("botDetail.param.tradeMode")}</label>
            <select defaultValue={tradeMode} onChange={(e) => (tradeMode = e.target.value as BotDetail["tradeMode"])}>
              <option value="futures">{t("botDetail.mode.futures")}</option>
              <option value="spot">{t("botDetail.mode.spot")}</option>
            </select>
          </div>
        </div>
      ),
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("botDetail.saveParams"),
          primary: true,
          onClick: () => {
            const amountNum = Number(stakeAmount);
            const maxNum = Number(maxOpenTrades);
            void actions.saveParams({
              stakeAmount: Number.isFinite(amountNum) ? amountNum : null,
              maxOpenTrades: Number.isFinite(maxNum) ? maxNum : null,
              stoploss,
              trailingStop,
              timeframe,
              tradeMode,
            });
          },
        },
      ],
    });
  };

  const riskEntries = Object.entries(bot.riskConfig ?? {});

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
            {bot.strategyName}
          </div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.timeframe")}</div>
          <div className="pv">{bot.timeframe}</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.stakeCurrency")}</div>
          <div className="pv">{bot.stakeCurrency}</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.stakeAmount")}</div>
          <div className="pv">{bot.stakeAmount.toLocaleString()}</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.maxOpenTrades")}</div>
          <div className="pv">{bot.maxOpenTrades}</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.tradeMode")}</div>
          <div className="pv" style={{ fontSize: 13 }}>
            {t(bot.tradeMode === "spot" ? "botDetail.mode.spot" : "botDetail.mode.futures")}
          </div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.stoploss")}</div>
          <div className="pv">{bot.stoploss}</div>
        </div>
        <div className="param">
          <div className="pk">{t("botDetail.param.trailingStop")}</div>
          <div className="pv">{bot.trailingStop}</div>
        </div>
        {riskEntries.map(([key, enabled]) => (
          <div className="param" key={key}>
            <div className="pk">{key}</div>
            <div className="pv" style={{ fontSize: 13 }}>
              {t(enabled ? "botDetail.on" : "botDetail.off")}
            </div>
          </div>
        ))}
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

/** AI Insights 面板：投研摘要 + 信号一致性（取自 getBotAiSummary）。 */
function AiPanel({ bot }: { bot: BotDetail }) {
  const botId = bot.id;
  const query = new URLSearchParams({ symbol: bot.pairs[0] || "", timeframe: bot.timeframe });
  const t = useT();
  const { data, loading, error } = useApi<BotAiSummary>(() => getBotAiSummary(botId), [botId, query.toString()]);
  if (loading || error || !data) {
    return (
      <div className="panel card">
        <PanelState loading={loading} error={error} empty={!data} />
        {!loading && bot.pairs.length > 0 && <Link className="btn btn-ghost" to={`/ai-research?${query}`}>{t("aiResearch.title")}</Link>}
      </div>
    );
  }
  query.set("reportId", String(data.reportId));
  const a = data.alignment;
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
            {t(`aiResearch.market.${data.trend}`)}
          </div>
          <div className="tiny muted">{bot.pairs[0]} · {bot.timeframe} · {new Date(data.generatedAt).toLocaleString()}</div>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--text-dim)", lineHeight: 1.7, marginTop: 12 }}>{data.narrative}</p>
        <Link className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 14 }} to={`/ai-research?${query}`}>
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
            {t(`aiResearch.signal.${a.aiRecommendation}`)} · {Math.round(a.aiConfidence * 100)}%
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.strategySignal")}</span>
          <span className={`v ${sideClass(a.strategySignal)}`}>{a.strategySignal ? sideLabel(t, a.strategySignal) : "—"}</span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.botCurrentSide")}</span>
          <span className={`v ${sideClass(a.botDirection)}`}>
            {a.botDirection ? sideLabel(t, a.botDirection) : "—"}{a.aligned && ` · ${t("botDetail.aligned")}`}
          </span>
        </div>
        <div className="kv">
          <span className="k">{t("botDetail.riskLevel")}</span>
          <span className="v" style={{ color: "var(--warn)" }}>
            {a.riskLevel ? t(`aiResearch.risk.${a.riskLevel}`) : "—"}
          </span>
        </div>

      </div>
    </div>
  );
}

/** Risk 面板：机器人风控各项限额条（取自 getBotRiskStatus）。 */
function RiskPanel({ botId }: { botId: number }) {
  const t = useT();
  const { data, loading, error } = useApi<BotRiskStatus>(() => getBotRiskStatus(botId), [botId]);
  if (loading || error || !data) {
    return (
      <div className="panel card">
        <PanelState loading={loading} error={error} empty={!data} />
      </div>
    );
  }
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.botRisk")}</h3>
        <Badge variant="run" height={22}>
          {data.overall}
        </Badge>
      </div>
      {data.rows.map((row, index) => (
        <div className="risk-row" key={`${row.label}-${index}`}>
          <span className="rl">{row.label}</span>
          <Meter width={`${Math.max(0, Math.min(100, row.valuePct))}%`} color={row.safe ? "var(--success)" : "var(--warn)"} />
          <span className="rv">{row.valueLabel}</span>
        </div>
      ))}
    </div>
  );
}

/** 日志级别筛选项（展示值 + 传给接口的 level，全部 = undefined）。 */
const LOG_FILTERS: { labelKey: string; level: string | undefined }[] = [
  { labelKey: "common.all", level: undefined },
  { labelKey: "botDetail.logTrade", level: "TRADE" },
  { labelKey: "botDetail.logError", level: "ERROR" },
];

/** Logs 面板：Freqtrade 原始日志（取自 getBotLogs，按级别筛选）。 */
function LogsPanel({ botId }: { botId: number }) {
  const t = useT();
  const [active, setActive] = useState(0);
  const level = LOG_FILTERS[active].level;
  const { data, loading, error } = useApi<BotLogEntry[]>(() => getBotLogs(botId, level), [botId, level]);
  const logs = data ?? [];

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("botDetail.logs")}</h3>
        <div className="seg">
          {LOG_FILTERS.map((f, index) => (
            <button key={f.labelKey} type="button" className={index === active ? "on" : ""} onClick={() => setActive(index)}>
              {t(f.labelKey)}
            </button>
          ))}
        </div>
      </div>
      {(loading || error || logs.length === 0) && <PanelState loading={loading} error={error} empty={logs.length === 0} />}
      {!loading && !error && logs.length > 0 && (
        <pre className="log">
          {logs.map((entry, index) => (
            <span key={index}>
              <span className="t">{entry.timestamp}</span> <span className={logLevelClass(entry.level)}>{entry.level}</span>{" "}
              {entry.message}
              {index < logs.length - 1 ? "\n" : ""}
            </span>
          ))}
        </pre>
      )}
    </div>
  );
}

/** Settings 面板：开关设置（updateBotSettings）+ 危险操作（deleteBot）。 */
function SettingsPanel({ bot, actions }: { bot: BotDetail; actions: ControlActions }) {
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
          <Switch checked={bot.telegramNotify} onChange={(on) => actions.saveSettings({ telegramNotify: on })} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.autoHalt")}</div>
            <div className="sr-d">{t("botDetail.autoHaltDesc")}</div>
          </div>
          <Switch checked={bot.autoStopOnError} onChange={(on) => actions.saveSettings({ autoStopOnError: on })} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.aiSignalFilter")}</div>
            <div className="sr-d">{t("botDetail.aiSignalFilterDesc")}</div>
          </div>
          <Switch checked={bot.aiSignalFilter} onChange={(on) => actions.saveSettings({ aiSignalFilter: on })} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("botDetail.allowLive")}</div>
            <div className="sr-d">{t("botDetail.allowLiveDesc")}</div>
          </div>
          <Switch aria-label={t("botDetail.allowLive")} disabled={actions.busy || bot.status !== "stopped"} checked={bot.liveEnabled} onChange={() => actions.switchLive()} />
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
          <button className="btn btn-danger btn-sm" onClick={actions.remove} disabled={actions.removing || bot.status !== "stopped"}>
            {t(actions.removing ? "botDetail.deleting" : "botDetail.deleteBot")}
          </button>
        </div>
      </div>
    </>
  );
}

/** 详情主体：拿到 botId 后拉取 getBot，编排控制操作与各 tab。 */
function BotDetailBody({ botId }: { botId: number }) {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const { data: bot, loading, error, refetch } = useApi<BotDetail>(() => getBot(botId), [botId]);
  const [tab, setTab] = useState("overview");

  const navigate = useNavigate();
  const [removing, setRemoving] = useState(false);

  async function removeBot() {
    if (removing) return;
    setRemoving(true);
    try {
      await deleteBot(botId);
      if (!contentRef.current) return;
      ui.toast(`${name} ${t("botDetail.deletedToast")}`);
      navigate("/bots", { replace: true });
    } catch (err) {
      if (contentRef.current) ui.toast(err instanceof Error && !(err instanceof TypeError || err instanceof DOMException) ? err.message : t("botDetail.deleteUnconfirmed"), "danger");
    } finally {
      setRemoving(false);
    }
  }

  const confirmAction = useBotConfirmation();
  const [busy, setBusy] = useState(false);
  // 通用：执行写操作 → 成功 toast + refetch；失败 toast danger。
  const run = async (fn: () => Promise<unknown>, okToast: string): Promise<boolean> => {
    if (busy || removing || !contentRef.current) return false;
    setBusy(true);
    try {
      await fn();
      if (contentRef.current) ui.toast(okToast, "ok");
      return true;
    } catch (err: unknown) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
      return false;
    } finally {
      setBusy(false);
      refetch();
    }
  };

  const name = bot?.name ?? "";

  const live = bot?.runMode === "live";
  const actions: ControlActions = {
    busy: busy || removing || loading,
    removing,
    pause: () =>
      ui.confirm({
        title: `${t("common.pause")} ${name}`,
        body: t("botDetail.pauseBody"),
        okText: t("common.pause"),
        onConfirm: () => void run(() => stopBot(botId), `${name} ${t("botDetail.pausedToast")}`),
      }),
    start: () => confirmAction(`${t("common.start")} ${name}`, t(live ? "bots.liveBody" : "bots.startBody"),
      t("common.start"), live, (form) => void run(() => startBot(botId, form), t("bots.startedToast"))),
    restart: () => confirmAction(`${t("botDetail.restart")} ${name}`, t(live ? "bots.liveBody" : "bots.restartBody"),
      t("botDetail.restart"), live, (form) => void run(() => restartBot(botId, form), t("bots.restartedToast"))),
    emergencyStop: () =>
      ui.confirm({
        title: `${t("botDetail.emergencyStop")} ${name}`,
        body: t("botDetail.emergencyStopBody"),
        okText: t("botDetail.emergencyStop"),
        danger: true,
        onConfirm: () => void run(() => stopBot(botId), `${name} ${t("botDetail.emergencyStoppedToast")}`),
      }),
    switchLive: () => confirmAction(
      t(live ? "bots.switchDry" : "botDetail.switchToLiveTitle"),
      t(live ? "bots.switchDryBody" : "botDetail.switchToLiveBody"),
      t(live ? "common.confirm" : "botDetail.switchToLiveOk"), !live,
      (form) => void run(() => enableBotLive(botId, { ...form, enabled: !live }),
        t(live ? "bots.switchedDry" : "botDetail.switchSubmittedToast"))),
    saveParams: (payload) => run(() => updateBot(botId, payload), t("botDetail.paramsUpdatedToast")),
    saveSettings: (payload) => void run(() => updateBotSettings(botId, payload), t("botDetail.paramsUpdatedToast")),
    remove: () =>
      ui.confirm({
        title: `${t("common.delete")} ${name}`,
        body: t("botDetail.deleteBotDesc"),
        okText: t("common.delete"),
        danger: true,
        onConfirm: removeBot,
      }),
  };

  const subtitle = bot
    ? `${t("botDetail.botIdPrefix")}: ${bot.id} · ${t(bot.status === "unknown" ? "bots.unknown" : bot.status === "running" ? "botDetail.containerRunning" : "botDetail.containerStopped")}`
    : t("botDetail.subtitle");

  const showLiveBanner = bot?.status === "stopped" && !live;

  const items: TabItem[] = bot
    ? [
        { key: "overview", label: t("botDetail.tab.overview"), content: <OverviewPanel bot={bot} botId={botId} goTrades={() => setTab("trades")} /> },
        { key: "trades", label: t("botDetail.tab.trades"), content: <TradesPanel botId={botId} /> },
        {
          key: "positions",
          label: (
            <>
              {t("botDetail.tab.positions")} <span className="pt-badge">{bot.positions ?? "—"}</span>
            </>
          ),
          content: <PositionsPanel botId={botId} />,
        },
        { key: "config", label: t("botDetail.tab.config"), content: <ConfigPanel bot={bot} actions={actions} goSettings={() => setTab("settings")} /> },
        { key: "ai", label: t("botDetail.tab.ai"), content: <AiPanel bot={bot} key={botId} /> },
        { key: "risk", label: t("botDetail.tab.risk"), content: <RiskPanel botId={botId} /> },
        { key: "logs", label: t("botDetail.tab.logs"), content: <LogsPanel botId={botId} /> },
        { key: "settings", label: t("botDetail.tab.settings"), content: <SettingsPanel bot={bot} actions={actions} /> },
      ]
    : [];

  return (
    <>
      <Topbar title={<TopbarTitle bot={bot} />} subtitle={subtitle} right={<TopbarRight bot={bot} />} />
      <div className="content pg-bot-detail" ref={contentRef}>
        {loading && !bot && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}</div>}
        {bot && (
          <>
            <BotHeader bot={bot} actions={actions} />
            {showLiveBanner && <LiveBanner actions={actions} />}

            <div className="ptabs" data-rise data-order={3}>
              {items.map((it) => (
                <button key={it.key} type="button" className={`ptab ${tab === it.key ? "on" : ""}`} onClick={() => setTab(it.key)}>
                  {it.label}
                </button>
              ))}
            </div>

            <div data-rise data-order={4}>
              {items.filter((it) => it.key === tab).map((it) => (
                <div key={it.key} className={`ptab-panel ${tab === it.key ? "on" : ""}`}>
                  {it.content}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/** Bot Detail 机器人详情页：从 ?id= 解析 botId，缺省时取列表首个机器人兜底。 */
export function BotDetailPage() {
  const t = useT();
  const [searchParams] = useSearchParams();
  const idParam = searchParams.get("id");
  const parsedId = idParam != null && idParam !== "" ? Number(idParam) : null;
  const queryId = parsedId != null && Number.isFinite(parsedId) ? parsedId : null;

  const [fallbackId, setFallbackId] = useState<number | null>(null);
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const [resolving, setResolving] = useState<boolean>(queryId == null);

  // 无 ?id= 时拉取列表取首个机器人 id 兜底。
  useEffect(() => {
    if (queryId != null) {
      setResolving(false);
      return;
    }
    let alive = true;
    setResolving(true);
    setFallbackError(null);
    listBots()
      .then((bots) => {
        if (!alive) return;
        setFallbackId(bots.length > 0 ? bots[0].id : null);
      })
      .catch((err: unknown) => {
        if (alive) setFallbackError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (alive) setResolving(false);
      });
    return () => {
      alive = false;
    };
  }, [queryId]);

  const botId = queryId ?? fallbackId;

  if (resolving) {
    return (
      <>
        <Topbar title={t("botDetail.name")} subtitle={t("botDetail.subtitle")} right={<TopbarRight bot={null} />} />
        <div className="content pg-bot-detail">
          <div className="panel panel-pad">{t("common.loading")}</div>
        </div>
      </>
    );
  }

  if (botId == null) {
    return (
      <>
        <Topbar title={t("botDetail.name")} subtitle={t("botDetail.subtitle")} right={<TopbarRight bot={null} />} />
        <div className="content pg-bot-detail">
          <div className={`panel panel-pad ${fallbackError ? "neg" : "muted"}`}>{fallbackError ?? t("botDetail.noBot")}</div>
        </div>
      </>
    );
  }

  return <BotDetailBody key={botId} botId={botId} />;
}
