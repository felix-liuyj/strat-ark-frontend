import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/i18n/i18n";
import { AIR_AGENTS, AIR_LIST, AIR_ZONES, ARCH_NODES, FLOW_STEPS, SAFETY_CARDS, VALUE_CARDS } from "@/pages/home/data";
import { HomeIcon } from "@/pages/home/icons";

const tx = (t: (key: string) => string, value: string) =>
  value.includes(".") ? t(value) : value;

/** 核心价值：4 张价值卡（悬停上浮）。 */
export function ValueSection() {
  const t = useT();
  return (
    <section className="section value">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            {t("home.value.eyebrow")}
          </span>
          <h2 className="sec-title" data-reveal>
            {t("home.value.title")}
          </h2>
          <p className="sec-sub" data-reveal>
            {t("home.value.sub")}
          </p>
        </div>
        <div className="value-grid">
          {VALUE_CARDS.map((c) => (
            <article className="panel value-card" data-stagger key={c.title}>
              <div className={`vc-ico ${c.iconClass}`}>
                <HomeIcon name={c.icon} />
              </div>
              <h3>{t(c.title)}</h3>
              <p>{t(c.desc)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 运行流程：6 步进度条（滚动 scrub 填充 + 步骤点亮）。 */
export function FlowSection() {
  const t = useT();
  return (
    <section className="section flow" id="flow">
      <div className="grid-bg" />
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            {t("home.flow.eyebrow")}
          </span>
          <h2 className="sec-title" data-reveal>
            {t("home.flow.title")}
          </h2>
          <p className="sec-sub" data-reveal>
            {t("home.flow.sub")}
          </p>
        </div>
        <div className="flow-track">
          <div className="flow-line">
            <span className="flow-line-fill" />
          </div>
          <div className="flow-steps">
            {FLOW_STEPS.map((s) => (
              <div className="flow-step" data-step key={s.n}>
                <span className="fs-n">{s.n}</span>
                <b>{t(s.title)}</b>
                <p>{t(s.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** AI Research Room 高亮：结构化报告卡（信心环 + 入场区间 + agents）。 */
export function AiRoomSection() {
  const t = useT();
  return (
    <section className="section airoom">
      <div className="container airoom-inner">
        <div className="airoom-copy">
          <span className="eyebrow" data-reveal>
            {t("home.aiRoom.eyebrow")}
          </span>
          <h2 className="sec-title" data-reveal>
            {t("home.aiRoom.title1")}
            <br />
            {t("home.aiRoom.title2")}
          </h2>
          <p className="sec-sub" data-reveal>
            {t("home.aiRoom.sub")}
          </p>
          <ul className="air-list">
            {AIR_LIST.map((item) => (
              <li data-stagger key={item}>
                <span className="check">
                  <HomeIcon name="check" strokeWidth={2.6} />
                </span>
                {t(item)}
              </li>
            ))}
          </ul>
          <Link className="btn btn-ghost" to="/ai-research" data-reveal>
            {t("home.aiRoom.open")} <span className="arr"><HomeIcon name="arrow-right" strokeWidth={2} /></span>
          </Link>
        </div>
        <div className="airoom-vis" data-reveal>
          <div className="panel air-report">
            <div className="air-rhead">
              <div>
                <span className="mono tiny muted">{t("home.aiRoom.symbolGenerated")}</span>
                <div className="air-decision">
                  {t("status.watch")} <span className="muted">{t("home.aiRoom.recommendation")}</span>
                </div>
              </div>
              <div className="air-conf">
                <svg viewBox="0 0 44 44" className="conf-ring">
                  <circle cx="22" cy="22" r="18" stroke="rgba(148,163,184,.18)" strokeWidth="4" fill="none" />
                  <circle
                    className="conf-arc"
                    cx="22"
                    cy="22"
                    r="18"
                    stroke="#5EEAD4"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="113"
                    strokeDashoffset="113"
                    transform="rotate(-90 22 22)"
                  />
                </svg>
                <span className="conf-num mono">{t("home.aiRoom.confidenceGenerated")}</span>
              </div>
            </div>
            <div className="air-zones">
              {AIR_ZONES.map((z) => (
                <div className="zone" key={z.label}>
                  <span>{t(z.label)}</span>
                  <b className={`mono ${z.tone ?? ""}`.trim()}>{tx(t, z.value)}</b>
                </div>
              ))}
            </div>
            <div className="air-agents">
              {AIR_AGENTS.map((a) => (
                <div className="agent" data-agent key={a.name}>
                  <span className="ag-dot" style={{ background: a.color }} />
                  {t(a.name)}
                  <small>{t(a.note)}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 风险优先：4 张风控卡 + Dry-run / Live 对照。 */
export function SafetySection() {
  const t = useT();
  return (
    <section className="section safety" id="safety">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal style={{ color: "var(--warn)" }}>
            {t("home.safety.eyebrow")}
          </span>
          <h2 className="sec-title" data-reveal>
            {t("home.safety.title")}
          </h2>
          <p className="sec-sub" data-reveal>
            {t("home.safety.sub")}
          </p>
        </div>
        <div className="safety-grid">
          {SAFETY_CARDS.map((c) => (
            <div className="panel safety-card" data-stagger key={c.title}>
              <div className="sc-ico">
                <HomeIcon name={c.icon} strokeWidth={1.8} />
              </div>
              <h3>{t(c.title)}</h3>
              <p>{t(c.desc)}</p>
            </div>
          ))}
        </div>
        <div className="dryvslive" data-reveal>
          <div className="dvl dvl-dry">
            <span className="badge badge-dry">
              <span className="dot" />
              {t("home.safety.dry")}
            </span>
            <p>{t("home.safety.dryDesc")}</p>
          </div>
          <div className="dvl-arrow">
            {t("home.safety.arrow")} <span className="arr"><HomeIcon name="arrow-right" strokeWidth={2} /></span>
          </div>
          <div className="dvl dvl-live">
            <span className="badge badge-live">
              <span className="dot" />
              {t("home.safety.live")}
            </span>
            <p>{t("home.safety.liveDesc")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 技术架构：Freqtrade + TradingAgents + FastAPI + React UI。 */
export function ArchSection() {
  const t = useT();
  return (
    <section className="section arch" id="arch">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            {t("home.arch.eyebrow")}
          </span>
          <h2 className="sec-title" data-reveal>
            {t("home.arch.title")}
          </h2>
        </div>
        <div className="arch-row">
          {ARCH_NODES.map((n, i) => (
            <Fragment key={n.name}>
              <div className="arch-node panel" data-stagger>
                <span className="an-tag">{t(n.tag)}</span>
                <b>{n.name}</b>
                <p>{t(n.desc)}</p>
              </div>
              {i < ARCH_NODES.length - 1 && <div className="arch-plus">+</div>}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 结尾 CTA：行动召唤 + 风险声明条。 */
export function CtaSection() {
  const t = useT();
  return (
    <section className="section cta">
      <div className="cta-glow" />
      <div className="container cta-inner panel" data-reveal>
        <h2 className="cta-title">{t("home.cta.title")}</h2>
        <p className="cta-sub">{t("home.cta.sub")}</p>
        <div className="cta-actions">
          <Link className="btn btn-primary" to="/dashboard">
            {t("home.nav.console")} <span className="arr"><HomeIcon name="arrow-right" strokeWidth={2} /></span>
          </Link>
          <Link className="btn btn-ghost" to="/register">
            {t("home.cta.trial")}
          </Link>
        </div>
        <div className="risk-strip cta-risk">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("home.cta.risk")}
          </p>
        </div>
      </div>
    </section>
  );
}
