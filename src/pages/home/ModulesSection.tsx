import { useState } from "react";
import { Link } from "react-router-dom";
import { BACKTEST_BARS, MODULES, type ModuleItem } from "@/pages/home/data";
import { HomeIcon } from "@/pages/home/icons";

function ModulePreview({ m }: { m: ModuleItem }) {
  return (
    <>
      <div className="mp-head">
        <span className="mp-title">{m.tabTitle}</span>
        <Link className="btn btn-ghost btn-sm" to={m.to}>
          在控制台查看 →
        </Link>
      </div>
      <p className="mp-desc">{m.desc}</p>
      {m.type === "bars" ? (
        <>
          <div className="mp-bars">
            {BACKTEST_BARS.map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mp-grid" style={{ gridTemplateColumns: "repeat(4,1fr)", marginTop: 14 }}>
            {m.metrics!.map(([k, v]) => (
              <div className="mp-row" key={k} style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                <span className="k">{k}</span>
                <span className="v" style={{ margin: 0 }}>
                  {v}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mp-grid">
            {m.rows!.map(([k, v]) => (
              <div className="mp-row" key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>
          <div className="mp-feat">
            {m.feats!.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/** 产品模块：左侧 6 个 tab，右侧预览面板（切换时重放淡入，复刻 site.js initModuleTabs）。 */
export function ModulesSection() {
  const [active, setActive] = useState(0);
  return (
    <section className="section modules" id="modules">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            Platform · 产品模块
          </span>
          <h2 className="sec-title" data-reveal>
            一个界面，统一研究、策略、执行与风控
          </h2>
          <p className="sec-sub" data-reveal>
            将原本分散的策略、Bot、信号、日志、回测与 AI 报告统一到一个产品体验。
          </p>
        </div>
        <div className="mod-layout">
          <div className="mod-tabs">
            {MODULES.map((m, i) => (
              <button key={m.tabTitle} className={`mod-tab ${i === active ? "is-active" : ""}`} onClick={() => setActive(i)}>
                <span className="mt-ico">
                  <HomeIcon name={m.icon} />
                </span>
                <span className="mt-txt">
                  <b>{m.tabTitle}</b>
                  <small>{m.tabSub}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="mod-preview panel mp-swap" key={active}>
            <ModulePreview m={MODULES[active]} />
          </div>
        </div>
      </div>
    </section>
  );
}
