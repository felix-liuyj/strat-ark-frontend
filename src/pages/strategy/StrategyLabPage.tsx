import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Chips } from "@/components/Chips";
import { useUI } from "@/ui/UIProvider";
import { STRATEGIES, type Strategy, type StrategyRisk, type StrategyStatus } from "@/pages/strategy/data";
import "@/pages/strategy/strategy.css";

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

/** 分类筛选 chip 的 i18n key（Chips 组件按值渲染，这里直接给 key 列表）。 */
const CATEGORY_CHIP_KEYS = [
  "strategy.catAll",
  "strategy.catTrend",
  "strategy.catRange",
  "strategy.catBreakout",
  "strategy.catAi",
  "strategy.catRisk",
];

/** 风险逻辑 token 到风险标签 i18n key。 */
const RISK_LABEL_KEY: Record<StrategyRisk, string> = {
  high: "strategy.riskHigh",
  medium: "strategy.riskMed",
  low: "strategy.riskLow",
};

/** 状态逻辑 token 到 i18n key。 */
const STATUS_KEY: Record<StrategyStatus, string> = {
  active: "strategy.statusActive",
  testing: "strategy.statusTesting",
};

/** 策略类型图标（内嵌 SVG，替换设计稿的 emoji）。 */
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

/** 源码预览里 class 名：去掉非字母字符（复刻原 replace(/[^A-Za-z]/g,'')）。 */
const className = (name: string) => name.replace(/[^A-Za-z]/g, "");

/** 源码预览里的 stoploss 字面量：复刻原 (params.find(/stop/i)||['','-0.06'])[1].replace('%','').replace('-','-0.0')。 */
function stoplossLiteral(s: Strategy): string {
  const found = s.params.find((p) => /stop/i.test(p[0])) ?? ["", "-0.06"];
  return found[1].replace("%", "").replace("-", "-0.0");
}

export function StrategyLabPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const [active, setActive] = useState(0);
  const detailRef = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);
  const s = STRATEGIES[active];

  // 选中策略变化时绘制 equity 曲线（复刻原 [data-draw] / [data-area] 动画）。
  useEffect(() => {
    const el = detailRef.current;
    if (!el) return;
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
    if (!firstRun.current) {
      gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    }
    firstRun.current = false;
    draws.forEach((p) => {
      const l = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1, ease: "power2.out" });
    });
    areas.forEach((a) => gsap.fromTo(a, { opacity: 0 }, { opacity: 1, duration: 0.8 }));
  }, [active]);

  const onBacktest = () => ui.toast(`${s.name} ${t("strategy.backtestToast")}`, "ok");
  const onApply = () =>
    ui.confirm({
      title: `${t("strategy.applyTitle")} ${s.name} ${t("strategy.applyToBotQ")}`,
      body: t("strategy.applyBody"),
      okText: t("strategy.applyTitle"),
      toast: `${s.name} ${t("strategy.appliedToast")}`,
    });

  const onImport = () =>
    ui.modal({
      title: t("strategy.import"),
      subtitle: t("strategy.importSubtitle"),
      tone: "brand",
      content: (
        <>
          <div className="fg"><label>{t("strategy.strategyFile")}</label><input placeholder={t("strategy.choosePy")} /></div>
          <div className="fg" style={{ marginTop: 12 }}><label>{t("strategy.strategyName")}</label><input placeholder={t("strategy.importNameExample")} /></div>
        </>
      ),
      buttons: [{ label: t("common.cancel") }, { label: t("strategy.import"), primary: true, onClick: () => ui.toast(t("strategy.importedToast"), "ok") }],
    });

  const onNew = () =>
    ui.modal({
      title: t("strategy.newTitle"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg" style={{ gridColumn: "1/-1" }}><label>{t("strategy.strategyName")}</label><input placeholder={t("strategy.nameExample")} /></div>
          <div className="fg"><label>{t("strategy.typeLabel")}</label><select><option>{t("strategy.typeTrend")}</option><option>{t("strategy.typeMeanRev")}</option><option>{t("strategy.typeBreakout")}</option><option>{t("strategy.typeAi")}</option></select></div>
          <div className="fg"><label>{t("strategy.timeframe")}</label><select><option>15m</option><option>1h</option><option>4h</option></select></div>
        </div>
      ),
      buttons: [{ label: t("common.cancel") }, { label: t("common.create"), primary: true, onClick: () => ui.toast(t("strategy.createdToast"), "ok") }],
    });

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
            <input placeholder={t("strategy.searchStrategy")} />
          </div>
          <Chips items={CATEGORY_CHIP_KEYS.map((k) => t(k))} defaultOn={[t("strategy.catAll")]} />
        </div>

        <div className="sl-layout">
          {/* ---------- LEFT: list ---------- */}
          <div className="sl-list" data-rise data-order={2}>
            {STRATEGIES.map((st) => (
              <div
                key={st.id}
                className={`panel list-item sl-card ${st.id === active ? "sel" : ""}`.trim()}
                style={{ flexDirection: "column", alignItems: "stretch", padding: 15 }}
                onClick={() => setActive(st.id)}
              >
                <div className="slc-top">
                  <span className={`slc-ic ${st.col}`}>
                    <StratIcon kind={st.ico} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="slc-n">{st.name}</div>
                    <div className="slc-meta">{t(st.type)} · {t(st.tf)}</div>
                  </div>
                  <span className={`badge badge-${riskColor(st.risk)}`} style={{ height: 22 }}><span className="dot" />{t(RISK_LABEL_KEY[st.risk])}</span>
                </div>
                <div className="slc-foot">
                  <div className="slc-kv"><span>{t("strategy.backtestReturn")}</span><b className={st.ret.startsWith("+") ? "pos" : ""}>{t(st.ret)}</b></div>
                  <div className="slc-kv"><span>{t("strategy.maxDrawdown")}</span><b>{st.dd}</b></div>
                  <div className="slc-kv"><span>{t("th.status")}</span><b style={{ color: st.status === "active" ? "var(--brand)" : "var(--warn)" }}>{t(STATUS_KEY[st.status])}</b></div>
                </div>
              </div>
            ))}
          </div>

          {/* ---------- RIGHT: detail ---------- */}
          <div className="panel card" data-rise data-order={3} ref={detailRef}>
            <div className="card-head" style={{ alignItems: "flex-start" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span className={`slc-ic ${s.col}`} style={{ width: 44, height: 44 }}>
                  <StratIcon kind={s.ico} />
                </span>
                <div>
                  <h3 style={{ fontSize: 19 }}>{s.name}</h3>
                  <div className="tiny muted">{t(s.type)} · {t("strategy.bestFor")}{t(s.market)} · {t("strategy.timeframe")} {t(s.tf)}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={onBacktest}>{t("strategy.runBacktest")}</button>
                <button className="btn btn-primary btn-sm" onClick={onApply}>
                  {t("strategy.applyToBot")}
                  <ArrowRightIcon />
                </button>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, margin: "4px 0 18px", flexWrap: "wrap" }}>
              {s.tags.map((tag) => (
                <span key={tag} className="chip" style={{ height: 30, cursor: "default" }}>{t(tag)}</span>
              ))}
            </div>
            <div className="grid g-4" style={{ gap: 12, marginBottom: 20 }}>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("strategy.backtestReturn")}</div>
                <div className={`m-v ${s.ret.startsWith("+") ? "pos" : ""}`.trim()} style={{ fontSize: 22 }}>{t(s.ret)}</div>
              </div>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("strategy.maxDrawdown")}</div>
                <div className="m-v" style={{ fontSize: 22, color: "var(--warn)" }}>{s.dd}</div>
              </div>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("strategy.winRate")}</div>
                <div className="m-v" style={{ fontSize: 22 }}>{s.win}</div>
              </div>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("strategy.sharpe")}</div>
                <div className="m-v" style={{ fontSize: 22 }}>{s.sharpe}</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 12 }}>{t("strategy.parameters")}</h4>
                <div className="param-grid">
                  {s.params.map((p) => (
                    <div className="param" key={p[0]}>
                      <div className="pk">{p[0]}</div>
                      <div className="pv">{t(p[1])}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 12 }}>{t("strategy.equity")}</h4>
                <svg viewBox="0 0 720 180" preserveAspectRatio="none" style={{ width: "100%", height: 150 }}>
                  <defs>
                    <linearGradient id="slf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#5EEAD4" stopOpacity=".22" />
                      <stop offset="1" stopColor="#5EEAD4" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path data-area d={`${s.eq} L720,180 L0,180 Z`} fill="url(#slf)" opacity="0" />
                  <path data-draw d={s.eq} fill="none" stroke="#5EEAD4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 22 }}>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>{t("strategy.versions")}</h4>
                <div className="ver">
                  <span className="vt" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{t("strategy.verCurrent")}</div>
                    <div className="tiny muted">{t("strategy.verNote13")}</div>
                  </div>
                  <span className="tiny muted">{t("strategy.ver2d")}</span>
                </div>
                <div className="ver">
                  <span className="vt" style={{ background: "var(--text-mut)" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>v1.2</div>
                    <div className="tiny muted">{t("strategy.verNote12")}</div>
                  </div>
                  <span className="tiny muted">{t("strategy.ver1w")}</span>
                </div>
                <div className="ver">
                  <span className="vt" style={{ background: "var(--text-mut)" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>v1.1</div>
                    <div className="tiny muted">{t("strategy.verNote11")}</div>
                  </div>
                  <span className="tiny muted">{t("strategy.ver3w")}</span>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>{t("strategy.source")}</h4>
                <pre className="code"><span className="cm"># {s.name}</span>{`\n`}<span className="kw">class</span>{" "}<span className="fn">{className(s.name)}</span>{`(IStrategy):
    timeframe = `}<span className="st">{`'${t(s.tf).split(" ")[0]}'`}</span>{`
    stoploss = `}<span className="nm">{stoplossLiteral(s)}</span>{`
    `}<span className="kw">def</span>{" "}<span className="fn">populate_entry_trend</span>{`(self, df):
        `}<span className="cm">{`# ${t("strategy.sourceComment")}`}</span>{`
        `}<span className="kw">return</span>{` df`}</pre>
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
        </div>
      </div>
    </>
  );
}
