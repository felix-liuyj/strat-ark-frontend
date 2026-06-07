import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { Chips } from "@/components/Chips";
import { useUI } from "@/ui/UIProvider";
import { STRATEGIES, type Strategy } from "@/pages/strategy/data";
import "@/pages/strategy/strategy.css";

const CATEGORY_CHIPS = ["全部", "趋势", "震荡", "突破", "AI 辅助", "风控"];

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

const riskColor = (r: string) => (r === "高" ? "live" : r === "中" ? "warn" : "run");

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

  const onBacktest = () => ui.toast(`${s.name} ${t("回测任务已提交 · 运行中")}`, "ok");
  const onApply = () =>
    ui.confirm({
      title: `${t("应用")} ${s.name} ${t("到 Bot？")}`,
      body: t("将把该策略（含当前参数）应用到选定的机器人，建议先在 Dry-run 模式验证。"),
      okText: t("应用"),
      toast: `${s.name} ${t("已应用 · 请选择目标 Bot")}`,
    });

  const onImport = () =>
    ui.modal({
      title: t("导入策略"),
      subtitle: t("上传 Freqtrade 策略文件 (.py)"),
      tone: "brand",
      content: (
        <>
          <div className="fg"><label>{t("策略文件")}</label><input placeholder={t("选择或拖拽 .py 文件…")} /></div>
          <div className="fg" style={{ marginTop: 12 }}><label>{t("策略名称")}</label><input placeholder="My Strategy" /></div>
        </>
      ),
      buttons: [{ label: t("取消") }, { label: t("导入"), primary: true, onClick: () => ui.toast(t("策略已导入"), "ok") }],
    });

  const onNew = () =>
    ui.modal({
      title: t("新建策略"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg" style={{ gridColumn: "1/-1" }}><label>{t("策略名称")}</label><input placeholder={t("例如 My Trend V1")} /></div>
          <div className="fg"><label>{t("类型")}</label><select><option>{t("趋势跟踪")}</option><option>{t("均值回归")}</option><option>{t("突破")}</option><option>{t("AI 辅助")}</option></select></div>
          <div className="fg"><label>{t("周期")}</label><select><option>15m</option><option>1h</option><option>4h</option></select></div>
        </div>
      ),
      buttons: [{ label: t("取消") }, { label: t("创建"), primary: true, onClick: () => ui.toast(t("策略已创建 · 进入参数配置"), "ok") }],
    });

  return (
    <>
      <Topbar
        title="Strategy Lab"
        subtitle={t("构建、管理、回测并迭代可执行的量化交易策略")}
        right={
          <>
            <button className="btn btn-ghost btn-sm" onClick={onImport}>{t("导入策略")}</button>
            <button className="btn btn-primary btn-sm" onClick={onNew}>{t("+ 新建策略")}</button>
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
            <input placeholder={t("搜索策略…")} />
          </div>
          <Chips items={CATEGORY_CHIPS} defaultOn={["全部"]} />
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
                    <div className="slc-meta">{t(st.type)} · {st.tf}</div>
                  </div>
                  <span className={`badge badge-${riskColor(st.risk)}`} style={{ height: 22 }}><span className="dot" />{t(`${st.risk}风险`)}</span>
                </div>
                <div className="slc-foot">
                  <div className="slc-kv"><span>{t("回测收益")}</span><b className={st.ret.startsWith("+") ? "pos" : ""}>{t(st.ret)}</b></div>
                  <div className="slc-kv"><span>{t("最大回撤")}</span><b>{st.dd}</b></div>
                  <div className="slc-kv"><span>{t("状态")}</span><b style={{ color: st.status === "可用" ? "var(--brand)" : "var(--warn)" }}>{t(st.status)}</b></div>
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
                  <div className="tiny muted">{t(s.type)} · {t("适用：")}{t(s.market)} · {t("周期")} {s.tf}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={onBacktest}>{t("回测")}</button>
                <button className="btn btn-primary btn-sm" onClick={onApply}>{t("应用到 Bot →")}</button>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, margin: "4px 0 18px", flexWrap: "wrap" }}>
              {s.tags.map((tag) => (
                <span key={tag} className="chip" style={{ height: 30, cursor: "default" }}>{t(tag)}</span>
              ))}
            </div>
            <div className="grid g-4" style={{ gap: 12, marginBottom: 20 }}>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("回测收益")}</div>
                <div className={`m-v ${s.ret.startsWith("+") ? "pos" : ""}`.trim()} style={{ fontSize: 22 }}>{t(s.ret)}</div>
              </div>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("最大回撤")}</div>
                <div className="m-v" style={{ fontSize: 22, color: "var(--warn)" }}>{s.dd}</div>
              </div>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">{t("胜率")}</div>
                <div className="m-v" style={{ fontSize: 22 }}>{s.win}</div>
              </div>
              <div className="panel metric" style={{ padding: 14 }}>
                <div className="m-k">Sharpe</div>
                <div className="m-v" style={{ fontSize: 22 }}>{s.sharpe}</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 12 }}>{t("参数配置 · Parameters")}</h4>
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
                <h4 style={{ fontSize: 14, marginBottom: 12 }}>{t("回测表现 · Equity")}</h4>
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
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>{t("版本记录 · Versions")}</h4>
                <div className="ver">
                  <span className="vt" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{t("v1.3 · current")}</div>
                    <div className="tiny muted">{t("优化 RSI 阈值，加入冷却机制")}</div>
                  </div>
                  <span className="tiny muted">{t("2 天前")}</span>
                </div>
                <div className="ver">
                  <span className="vt" style={{ background: "var(--text-mut)" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>v1.2</div>
                    <div className="tiny muted">{t("调整止损与移动止损")}</div>
                  </div>
                  <span className="tiny muted">{t("1 周前")}</span>
                </div>
                <div className="ver">
                  <span className="vt" style={{ background: "var(--text-mut)" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>v1.1</div>
                    <div className="tiny muted">{t("初版回测通过")}</div>
                  </div>
                  <span className="tiny muted">{t("3 周前")}</span>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>{t("源码预览 · Source")}</h4>
                <pre className="code"><span className="cm"># {s.name}</span>{`\n`}<span className="kw">class</span>{" "}<span className="fn">{className(s.name)}</span>{`(IStrategy):
    timeframe = `}<span className="st">{`'${s.tf.split(" ")[0]}'`}</span>{`
    stoploss = `}<span className="nm">{stoplossLiteral(s)}</span>{`
    `}<span className="kw">def</span>{" "}<span className="fn">populate_entry_trend</span>{`(self, df):
        `}<span className="cm">{`# ${t("规则化入场，由风控最终拦截")}`}</span>{`
        `}<span className="kw">return</span>{` df`}</pre>
              </div>
            </div>

            <div className="risk-strip" style={{ marginTop: 22 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
              <p className="risk-note">
                {t("回测表现基于历史数据，不代表未来收益。策略上线前建议先在 Dry-run 模式验证，并叠加风控策略限制回撤与敞口。")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
