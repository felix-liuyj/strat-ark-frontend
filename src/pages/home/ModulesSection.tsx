import { useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/i18n/i18n";
import { BACKTEST_BARS, MODULES, type ModuleItem } from "@/pages/home/data";
import { HomeIcon } from "@/pages/home/icons";

const tx = (t: (key: string) => string, value: string) =>
  value.startsWith("home.") || value.startsWith("status.") || value.startsWith("strategy.") ? t(value) : value;

function ModulePreview({ m }: { m: ModuleItem }) {
  const t = useT();
  return (
    <>
      <div className="mp-head">
        <span className="mp-title">{m.tabTitle}</span>
        <Link className="btn btn-ghost btn-sm" to={m.to}>
          {t("home.modules.view")} <span className="arr"><HomeIcon name="arrow-right" strokeWidth={2} /></span>
        </Link>
      </div>
      <p className="mp-desc">{t(m.desc)}</p>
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
                <span className="k">{tx(t, k)}</span>
                <span className="v">{tx(t, v)}</span>
              </div>
            ))}
          </div>
          <div className="mp-feat">
            {m.feats!.map((f) => (
              <span key={f}>{tx(t, f)}</span>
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
  const t = useT();
  return (
    <section className="section modules" id="modules">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            {t("home.modules.eyebrow")}
          </span>
          <h2 className="sec-title" data-reveal>
            {t("home.modules.title")}
          </h2>
          <p className="sec-sub" data-reveal>
            {t("home.modules.sub")}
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
                  <small>{t(m.tabSub)}</small>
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
