import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import { FG } from "@/components/Field";
import { useUI } from "@/ui/UIProvider";
import {
  createStrategy,
  getStrategy,
  importStrategy,
  listStrategies,
  updateStrategy,
} from "@/api/strategy";
import type { StrategyDetail, StrategyListItem, StrategyRisk, StrategyType } from "@/types/strategy";
import "@/pages/strategy/strategy.css";

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

const CATEGORIES = ["", "trend", "mean_reversion", "breakout", "ai_assisted", "risk_guard"];
const CATEGORY_CHIP_KEYS = [
  "strategy.catAll",
  "strategy.catTrend",
  "strategy.catRange",
  "strategy.catBreakout",
  "strategy.catAi",
  "strategy.catRisk",
];

/** 策略类型图标（内嵌 SVG，icon 字段为字符串标识 trend/range/breakout/shield/ai）。 */
const STRAT_ICON: Record<string, ReactNode> = {
  trend: (
    <>
      <path d="M3 17l5-6 4 4 7-9" />
      <path d="M21 6v5h-5" />
    </>
  ),
  range: <path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5M3 12a9 9 0 0 0 2.6 6.4M3 20v-5h5" />,
  breakout: <path d="M12 19V5M5 12l7-7 7 7" />,
  shield: (
    <>
      <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  ai: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
};

function StratIcon({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      {STRAT_ICON[kind] ?? STRAT_ICON.trend}
    </svg>
  );
}

const riskColor = (r: StrategyRisk) => (r === "high" ? "live" : r === "medium" ? "warn" : "run");

/** 收益串以 "+" 开头视为正向（高亮）。 */
const isPositive = (value: string) => value.trim().startsWith("+");

/** 新建 / 编辑 / 导入表单草稿，挂在调用方闭包，规避 modal content 与提交回调的状态隔离。 */
interface StrategyFormDraft {
  name: string;
  description: string;
  market: string;
  sourceCode: string;
  strategyType: StrategyType;
  timeframe: string;
}

/** 单个左侧列表卡。展示串（typeLabel/riskLabel/statusLabel/market）多为 i18n key，走 t()。 */
function StrategyCard({ item, selected, onSelect }: { item: StrategyListItem; selected: boolean; onSelect: (id: number) => void }) {
  const t = useT();
  return (
    <div
      className={`panel list-item sl-card ${selected ? "sel" : ""}`.trim()}
      style={{ flexDirection: "column", alignItems: "stretch", padding: 15 }}
      role="button" tabIndex={0} aria-pressed={selected}
      onKeyDown={(event) => {
        if (["Enter", " "].includes(event.key)) {
          event.preventDefault();
          onSelect(item.id);
        }
      }}
      onClick={() => onSelect(item.id)}
    >
      <div className="slc-top">
        <span className={`slc-ic ${item.iconColor}`}>
          <StratIcon kind={item.icon} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="slc-n">{item.name}</div>
          <div className="slc-meta">{t(item.typeLabel)} · {t(item.timeframe)}</div>
        </div>
        <span className={`badge badge-${riskColor(item.risk)}`} style={{ height: 22 }}>
          <span className="dot" />
          {t(item.riskLabel)}
        </span>
      </div>
      <div className="slc-foot">
        <div className="slc-kv">
          <span>{t("strategy.backtestReturn")}</span>
          <b className={isPositive(item.backtestReturn) ? "pos" : ""}>{item.backtestReturn}</b>
        </div>
        <div className="slc-kv">
          <span>{t("strategy.maxDrawdown")}</span>
          <b>{item.maxDrawdown}</b>
        </div>
        <div className="slc-kv">
          <span>{t("th.status")}</span>
          <b style={{ color: item.status === "available" ? "var(--brand)" : "var(--warn)" }}>{t(item.statusLabel)}</b>
        </div>
      </div>
    </div>
  );
}

interface DetailPanelProps {
  strategyId: number;
  /** 详情发生变更（更新 / 回测）后通知父层刷新列表。 */
  onChanged: () => void;
}

/** 右侧详情面板：挂载即按 strategyId 拉 getStrategy；切换 / 刷新由 strategyId + refetch 驱动。 */
function StrategyDetailPanel({ strategyId, onChanged }: DetailPanelProps) {
  const t = useT();
  const ui = useUI();
  const detailRef = useRef<HTMLDivElement>(null);
  const firstDraw = useRef(true);
  const { data, loading, error, refetch } = useApi<StrategyDetail>(() => getStrategy(strategyId), [strategyId]);

  // 详情数据到达 / 切换策略时绘制 equity 曲线（复刻原 [data-draw] / [data-area] 动画）。
  useEffect(() => {
    const el = detailRef.current;
    if (!el || !data) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draws = el.querySelectorAll<SVGPathElement>("[data-draw]");
    const areas = el.querySelectorAll<SVGPathElement>("[data-area]");
    if (reduce) {
      draws.forEach((p) => {
        p.style.strokeDashoffset = "0";
      });
      areas.forEach((a) => {
        a.style.opacity = "1";
      });
      return;
    }
    // 首屏由 useReveal 控制整体入场，仅切换时给详情整体一个回弹。
    if (!firstDraw.current) {
      gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    }
    firstDraw.current = false;
    draws.forEach((p) => {
      const l = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1, ease: "power2.out" });
    });
    areas.forEach((a) => gsap.fromTo(a, { opacity: 0 }, { opacity: 1, duration: 0.8 }));
  }, [data]);

  const fail = (err: unknown) => {
    ui.toast(err instanceof Error ? err.message : t("strategy.saveError"), "danger");
    return false;
  };

  const navigate = useNavigate();
  const onBacktest = () => navigate(`/backtest?strategyId=${strategyId}`);
  const onApply = () => {
    if (data?.id === strategyId) navigate(`/bot-wizard?strategyId=${strategyId}`);
  };

  /** 编辑策略：收集名称 / 描述 → updateStrategy → 刷新详情与列表。 */
  const onEdit = () => {
    if (!data) return;
    const draft: StrategyFormDraft = {
      name: data.name,
      description: data.description,
      market: data.market,
      sourceCode: "",
      strategyType: data.strategyType,
      timeframe: data.timeframe,
    };
    ui.modal({
      title: t("strategy.editTitle"),
      subtitle: t("strategy.editSubtitle"),
      tone: "brand",
      content: (
        <>
          <FG label={t("strategy.strategyName")}>
            <input
              defaultValue={draft.name}
              placeholder={t("strategy.nameExample")}
              onChange={(e) => {
                draft.name = e.target.value;
              }}
            />
          </FG>
          <FG label={t("strategy.marketSymbol")}>
            <input defaultValue={draft.market} maxLength={120} placeholder={t("strategy.marketPlaceholder")}
              onChange={(e) => { draft.market = e.target.value; }} />
          </FG>
          <FG label={t("strategy.strategyDesc")}>
            <input
              defaultValue={draft.description}
              placeholder={t("strategy.descPlaceholder")}
              onChange={(e) => {
                draft.description = e.target.value;
              }}
            />
          </FG>
        </>
      ),
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("common.saveChanges"),
          primary: true,
          onClick: () => {
            if (!draft.name.trim()) {
              ui.toast(t("strategy.nameRequired"), "warn");
              return false;
            }
            return updateStrategy(strategyId, { name: draft.name, description: draft.description, market: draft.market })
              .then(() => {
                ui.toast(t("strategy.savedToast"), "ok");
                refetch();
                onChanged();
              })
              .catch(fail);
          },
        },
      ],
    });
  };

  if (loading && !data) {
    return (
      <div className="panel card" data-rise data-order={3} ref={detailRef}>
        <div className="muted" style={{ padding: "26px 0", textAlign: "center" }}>{t("common.loading")}</div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="panel card" data-rise data-order={3} ref={detailRef}>
        <div className="neg" style={{ padding: "26px 0", textAlign: "center" }}>{error}</div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="panel card" data-rise data-order={3} ref={detailRef}>
        <div className="muted" style={{ padding: "26px 0", textAlign: "center" }}>{t("common.empty")}</div>
      </div>
    );
  }

  return (
    <div className="panel card" data-rise data-order={3} ref={detailRef}>
      <div className="card-head" style={{ alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span className={`slc-ic ${data.iconColor}`} style={{ width: 44, height: 44 }}>
            <StratIcon kind={data.icon} />
          </span>
          <div>
            <h3 style={{ fontSize: 19 }}>{data.name}</h3>
            <div className="tiny muted">{t(data.typeLabel)} · {t("strategy.bestFor")}{t(data.market)} · {t("strategy.timeframe")} {t(data.timeframe)}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {!data.isBuiltin && <button className="btn btn-ghost btn-sm" onClick={onEdit}>{t("common.edit")}</button>}
          <button className="btn btn-ghost btn-sm" disabled={data.runnable === false} onClick={onBacktest}>{t("strategy.runBacktest")}</button>
          <button className="btn btn-primary btn-sm" disabled={data.runnable === false} onClick={onApply}>
            {t("strategy.applyToBot")}
            <ArrowRightIcon />
          </button>
        </div>
      </div>
      {data.runnable === false && <p className="tiny muted">{t("strategy.draftOnly")}</p>}
      {data.description && <p className="tiny muted" style={{ margin: "2px 0 8px", lineHeight: 1.6 }}>{data.isBuiltin ? t(data.description) : data.description}</p>}
      <div style={{ display: "flex", gap: 8, margin: "4px 0 18px", flexWrap: "wrap" }}>
        {data.tags.map((tag) => (
          <span key={tag} className="chip" style={{ height: 30, cursor: "default" }}>{t(tag)}</span>
        ))}
      </div>
      <div className="grid g-4" style={{ gap: 12, marginBottom: 20 }}>
        <div className="panel metric" style={{ padding: 14 }}>
          <div className="m-k">{t("strategy.backtestReturn")}</div>
          <div className={`m-v ${isPositive(data.backtestReturn) ? "pos" : ""}`.trim()} style={{ fontSize: 22 }}>{data.backtestReturn}</div>
        </div>
        <div className="panel metric" style={{ padding: 14 }}>
          <div className="m-k">{t("strategy.maxDrawdown")}</div>
          <div className="m-v" style={{ fontSize: 22, color: "var(--warn)" }}>{data.maxDrawdown}</div>
        </div>
        <div className="panel metric" style={{ padding: 14 }}>
          <div className="m-k">{t("strategy.winRate")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>{data.winRate}</div>
        </div>
        <div className="panel metric" style={{ padding: 14 }}>
          <div className="m-k">{t("strategy.sharpe")}</div>
          <div className="m-v" style={{ fontSize: 22 }}>{data.sharpe}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
        <div>
          <h4 style={{ fontSize: 14, marginBottom: 12 }}>{t("strategy.parameters")}</h4>
          <div className="param-grid">
            {data.params.map((p) => (
              <div className="param" key={p[0]}>
                <div className="pk">{p[0]}</div>
                <div className="pv">{p[1]}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 style={{ fontSize: 14, marginBottom: 12 }}>{t("strategy.equity")}</h4>
          {data.equityCurve ? <svg viewBox="0 0 720 180" preserveAspectRatio="none" style={{ width: "100%", height: 150 }}>
            <defs>
              <linearGradient id="slf" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5EEAD4" stopOpacity=".22" />
                <stop offset="1" stopColor="#5EEAD4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path data-area d={`${data.equityCurve} L720,180 L0,180 Z`} fill="url(#slf)" opacity="0" />
            <path data-draw d={data.equityCurve} fill="none" stroke="#5EEAD4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg> : <span className="muted">{t("common.empty")}</span>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 22 }}>
        <div>
          <h4 style={{ fontSize: 14, marginBottom: 8 }}>{t("strategy.versions")}</h4>
          {data.versions.length === 0 && <div className="tiny muted">{t("common.empty")}</div>}
          {data.versions.map((v) => (
            <div className="ver" key={v.id}>
              <span className="vt" style={v.isCurrent ? undefined : { background: "var(--text-mut)" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{v.isCurrent ? `${v.version} · ${t("strategy.verCurrentTag")}` : v.version}</div>
                <div className="tiny muted">{v.changelog}</div>
              </div>
              <span className="tiny muted">{v.createdAt}</span>
            </div>
          ))}
        </div>
        <div>
          <h4 style={{ fontSize: 14, marginBottom: 8 }}>{t("strategy.source")}</h4>
          {data.sourceCode ? <pre className="code">{data.sourceCode}</pre> : t("common.empty")}
        </div>
      </div>

      <div className="risk-strip" style={{ marginTop: 22 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        <p className="risk-note">
          {t("strategy.riskNote")}
        </p>
      </div>
    </div>
  );
}

export function StrategyLabPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const { data, loading, error, refetch } = useApi<StrategyListItem[]>(() => listStrategies(), []);
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("type") ?? "";
  const list = (data ?? []).filter((item) =>
    (!category || item.strategyType === category) &&
    [item.name, t(item.market), t(item.typeLabel), item.timeframe].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );
  const activeId = list.find((item) => item.id === Number(params.get("id")))?.id ?? list[0]?.id ?? null;
  const change = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  };

  const fail = (err: unknown) => {
    ui.toast(err instanceof Error ? err.message : t("strategy.saveError"), "danger");
    return false;
  };

  /** 新建策略：收集名称 / 描述 → createStrategy → 刷新列表并选中新项。 */
  const onNew = () => {
    const draft: StrategyFormDraft = {
      name: "",
      description: "",
      market: "",
      sourceCode: "",
      strategyType: "trend",
      timeframe: "15m",
    };
    ui.modal({
      title: t("strategy.newTitle"),
      tone: "brand",
      content: (
        <>
          <FG label={t("strategy.strategyName")}>
            <input
              placeholder={t("strategy.nameExample")}
              onChange={(e) => {
                draft.name = e.target.value;
              }}
            />
          </FG>
          <FG label={t("strategy.strategyDesc")}>
            <input
              placeholder={t("strategy.descPlaceholder")}
              onChange={(e) => {
                draft.description = e.target.value;
              }}
            />
          </FG>
          <FG label={t("strategy.strategyType")}>
            <select
              defaultValue={draft.strategyType}
              onChange={(e) => {
                draft.strategyType = e.target.value as StrategyType;
              }}
            >
              <option value="trend">{t("strategy.typeTrend")}</option>
              <option value="mean_reversion">{t("strategy.typeMeanRev")}</option>
              <option value="breakout">{t("strategy.typeBreakout")}</option>
              <option value="ai_assisted">{t("strategy.typeAi")}</option>
              <option value="risk_guard">{t("strategy.typeRiskGuard")}</option>
            </select>
          </FG>
          <FG label={t("strategy.timeframe")}>
            <input
              defaultValue={draft.timeframe}
              onChange={(e) => {
                draft.timeframe = e.target.value;
              }}
            />
          </FG>
          <FG label={t("strategy.marketSymbol")}>
            <input
              placeholder={t("strategy.marketPlaceholder")}
              onChange={(e) => {
                draft.market = e.target.value;
              }}
            />
          </FG>
        </>
      ),
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("common.create"),
          primary: true,
          onClick: () => {
            if (!draft.name.trim()) {
              ui.toast(t("strategy.nameRequired"), "warn");
              return false;
            }
            return createStrategy({
              name: draft.name,
              description: draft.description || null,
              strategyType: draft.strategyType,
              timeframe: draft.timeframe || "15m",
              market: draft.market || null,
            })
              .then((created) => {
                ui.toast(t("strategy.createdToast"), "ok");
                refetch();
                setParams({ id: String(created.id) });
              })
              .catch(fail);
          },
        },
      ],
    });
  };

  /** 导入策略：收集名称 + 源码（.py 文本）→ importStrategy → 刷新列表并选中新项。 */
  const onImport = () => {
    const draft: StrategyFormDraft = {
      name: "",
      description: "",
      market: "",
      sourceCode: "",
      strategyType: "trend",
      timeframe: "15m",
    };
    ui.modal({
      title: t("strategy.import"),
      subtitle: t("strategy.importSubtitle"),
      tone: "brand",
      size: "lg",
      content: (
        <>
          <FG label={t("strategy.strategyName")}>
            <input
              placeholder={t("strategy.importNameExample")}
              onChange={(e) => {
                draft.name = e.target.value;
              }}
            />
          </FG>
          <FG label={t("strategy.marketSymbol")}>
            <input maxLength={120} placeholder={t("strategy.marketPlaceholder")}
              onChange={(e) => { draft.market = e.target.value; }} />
          </FG>
          <FG label={t("strategy.sourceCodeLabel")} full>
            <textarea
              rows={10}
              placeholder={t("strategy.sourcePlaceholder")}
              style={{ width: "100%", fontFamily: "var(--font-mono, monospace)", resize: "vertical" }}
              onChange={(e) => {
                draft.sourceCode = e.target.value;
              }}
            />
          </FG>
        </>
      ),
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("strategy.import"),
          primary: true,
          onClick: () => {
            if (!draft.name.trim() || !draft.sourceCode.trim()) {
              ui.toast(t("strategy.sourceRequired"), "warn");
              return false;
            }
            return importStrategy({ market: draft.market, name: draft.name, sourceCode: draft.sourceCode })
              .then((created) => {
                ui.toast(t("strategy.importedToast"), "ok");
                refetch();
                setParams({ id: String(created.id) });
              })
              .catch(fail);
          },
        },
      ],
    });
  };

  return (
    <>
      <Topbar
        title={t("strategy.title")}
        subtitle={t("strategy.subtitle")}
        right={
          <>
            <button className="btn btn-ghost btn-sm" onClick={onImport}>{t("strategy.import")}</button>
            <button className="btn btn-primary btn-sm" onClick={onNew}>{t("strategy.new")}</button>
          </>
        }
      />
      <div className="content pg-strategy" ref={contentRef}>
        <div className="toolbar" data-rise data-order={1}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input type="search" aria-label={t("strategy.searchStrategy")} placeholder={t("strategy.searchStrategy")} value={query} onChange={(e) => change("q", e.target.value)} />
          </div>
          <div className="chips">
            {CATEGORY_CHIP_KEYS.map((k, i) => (
              <button key={k} className={`chip ${category === CATEGORIES[i] ? "on" : ""}`}
                aria-pressed={category === CATEGORIES[i]} onClick={() => change("type", CATEGORIES[i])}>{t(k)}</button>
            ))}
          </div>
        </div>

        {loading && !data && <div className="panel panel-pad" data-rise data-order={2}>{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg" data-rise data-order={2}>{error}</div>}
        {!loading && !error && list.length === 0 && (
          <div className="panel panel-pad muted" data-rise data-order={2}>{t("common.empty")}</div>
        )}

        {list.length > 0 && (
          <div className="sl-layout">
            {/* ---------- LEFT: list ---------- */}
            <div className="sl-list" data-rise data-order={2}>
              {list.map((item) => (
                <StrategyCard key={item.id} item={item} selected={item.id === activeId} onSelect={(id) => change("id", String(id))} />
              ))}
            </div>

            {/* ---------- RIGHT: detail ---------- */}
            {activeId !== null && <StrategyDetailPanel key={activeId} strategyId={activeId} onChanged={refetch} />}
          </div>
        )}
      </div>
    </>
  );
}
