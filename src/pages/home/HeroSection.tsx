import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/i18n/i18n";
import { TRUST_ITEMS } from "@/pages/home/data";
import { HomeIcon } from "@/pages/home/icons";

/** 官网首页 Hero：标题/副文/行动按钮/指标 + 右侧权益面板（曲线描边、浮动信号卡）+ 信任条。 */
export function HeroSection() {
  const t = useT();
  return (
    <section className="hero section">
      <div className="grid-bg" />
      <div className="hero-stars" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow" data-reveal>
            {t("home.hero.eyebrow")}
          </span>
          <h1 className="hero-title">
            <span className="line" data-reveal>
              {t("home.hero.title1")}
            </span>
            <span className="line grad" data-reveal>
              {t("home.hero.title2")}
            </span>
          </h1>
          <p className="hero-sub" data-reveal>
            {t("home.hero.subPrefix")}
            <strong>{t("home.hero.research")}</strong>
            {t("home.hero.to")}
            <strong>{t("home.hero.execution")}</strong>
            {t("home.hero.subSuffix")}
          </p>
          <div className="hero-actions" data-reveal>
            <Link className="btn btn-primary" to="/dashboard">
              {t("home.nav.console")} <span className="arr"><HomeIcon name="arrow-right" strokeWidth={2} /></span>
            </Link>
            <a className="btn btn-ghost" href="#modules">
              {t("home.nav.moduleDetail")}
            </a>
          </div>
          <div className="hero-meta" data-reveal>
            <span>
              <b className="mono" data-count="8">
                0
              </b>{" "}
              {t("home.hero.modulesCount")}
            </span>
            <span className="sep" />
            <span>
              <b className="mono" data-count="8">
                0
              </b>{" "}
              {t("home.hero.agentsCount")}
            </span>
            <span className="sep" />
            <span>
              {t("home.hero.poweredBy")} <b>Freqtrade</b> + <b>TradingAgents</b>
            </span>
          </div>
        </div>

        <div className="hero-visual" data-reveal>
          <div className="hv-glow" />
          <div className="panel hv-card">
            <div className="hv-head">
              <div>
                <div className="hv-label">{t("home.hero.totalEquity")}</div>
                <div className="hv-equity mono tnum">
                  $
                  <span data-count="248512" data-fmt="comma">
                    0
                  </span>
                </div>
              </div>
              <span className="badge badge-run">
                <span className="dot" />
                {t("home.hero.systemHealthy")}
              </span>
            </div>
            <div className="hv-stats">
              <div className="hv-stat">
                <span className="hv-k">{t("home.hero.todayPnl")}</span>
                <span className="hv-v pos mono">+2.84%</span>
              </div>
              <div className="hv-stat">
                <span className="hv-k">{t("home.hero.maxDd")}</span>
                <span className="hv-v mono">-6.2%</span>
              </div>
              <div className="hv-stat">
                <span className="hv-k">{t("home.hero.aiBias")}</span>
                <span className="hv-v" style={{ color: "var(--brand)" }}>
                  {t("home.hero.trendUp")}
                </span>
              </div>
            </div>
            <svg className="hv-chart" viewBox="0 0 520 200" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#5EEAD4" stopOpacity=".28" />
                  <stop offset="1" stopColor="#5EEAD4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g className="hv-grid" stroke="rgba(148,163,184,.10)" strokeWidth="1">
                <line x1="0" y1="50" x2="520" y2="50" />
                <line x1="0" y1="100" x2="520" y2="100" />
                <line x1="0" y1="150" x2="520" y2="150" />
              </g>
              <path
                className="hv-area"
                d="M0,160 L40,150 L80,158 L120,132 L160,140 L200,110 L240,118 L280,86 L320,96 L360,64 L400,72 L440,44 L480,52 L520,30 L520,200 L0,200 Z"
                fill="url(#heroFill)"
              />
              <path
                className="hv-line"
                d="M0,160 L40,150 L80,158 L120,132 L160,140 L200,110 L240,118 L280,86 L320,96 L360,64 L400,72 L440,44 L480,52 L520,30"
                fill="none"
                stroke="#5EEAD4"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle className="hv-dot" cx="520" cy="30" r="4" fill="#5EEAD4" />
            </svg>
            <div className="hv-foot">
              <span className="chip-bot">
                <span className="dot dot-run" />
                {t("home.hero.botBtc")}
              </span>
              <span className="chip-bot">
                <span className="dot dot-blue" />
                {t("home.hero.botEth")}
              </span>
            </div>
          </div>

          <div className="float-chip fc-1 panel">
            <div className="fc-top">
              <span className="badge badge-dry">
                <span className="dot" />
                {t("home.hero.signal")}
              </span>
              <span className="mono tiny muted">10:30</span>
            </div>
            <div className="fc-body">
              {t("home.hero.signalBody")}
            </div>
          </div>
          <div className="float-chip fc-2 panel">
            <div className="fc-top">
              <span className="badge badge-warn">
                <span className="dot" />
                {t("home.hero.risk")}
              </span>
            </div>
            <div className="fc-body tiny">
              {t("home.hero.riskBody")}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="trust" data-reveal>
          <span className="trust-l">{t("home.trust.label")}</span>
          <div className="trust-items">
            {TRUST_ITEMS.map((item, i) => (
              <Fragment key={item}>
                <span>{t(item)}</span>
                {i < TRUST_ITEMS.length - 1 && <i />}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
