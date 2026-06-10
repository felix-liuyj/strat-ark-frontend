import type { Ref } from "react";
import { useT } from "@/i18n/i18n";

/**
 * 登录 / 注册页共用的左侧品牌区（深浅主题双版配色见 login.css）。
 * curveRef 供宿主页面的 GSAP 入场动画做描边绘制。
 */
export function AuthBrandPanel({ curveRef }: { curveRef?: Ref<SVGPathElement> }) {
  const t = useT();
  return (
    <div className="lo-brand">
      <div className="grid-bg" />
      <div className="lo-glow" />
      <svg className="lo-curve" viewBox="0 0 700 900" preserveAspectRatio="none" aria-hidden="true">
        <path
          ref={curveRef}
          id="loCurve"
          d="M-20,720 L80,690 L160,710 L240,620 L320,650 L400,520 L480,560 L560,420 L640,470 L740,300"
          fill="none"
          stroke="rgba(94,234,212,.5)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <a className="logo">
        <img
          src="/mark.svg"
          alt="StratArk"
          className="mark"
          style={{ height: 38, width: "auto", display: "block", flex: "none" }}
        />
        <span className="wordmark">
          <span className="wm-en">
            Strat<span className="ark">Ark</span>
          </span>
          <span className="wm-zh">
            策<span className="ark">舟</span>
          </span>
        </span>
      </a>

      <div className="lo-hero">
        <span className="eyebrow" data-lo>
          {t("login.eyebrow")}
        </span>
        <h1 data-lo>
          {t("login.heroTitle1")}
          <br />
          <span className="grad">{t("login.heroTitle2")}</span>
        </h1>
        <p data-lo>{t("login.heroSub")}</p>
      </div>

      <div className="lo-points" data-lo>
        <span className="lp">
          <span className="dt" style={{ background: "var(--brand)" }} />
          {t("login.point.ai")}
        </span>
        <span className="lp">
          <span className="dt" style={{ background: "var(--blue)" }} />
          {t("login.point.strategy")}
        </span>
        <span className="lp">
          <span className="dt" style={{ background: "var(--success)" }} />
          {t("login.point.execution")}
        </span>
        <span className="lp">
          <span className="dt" style={{ background: "var(--warn)" }} />
          {t("login.point.risk")}
        </span>
      </div>
    </div>
  );
}
