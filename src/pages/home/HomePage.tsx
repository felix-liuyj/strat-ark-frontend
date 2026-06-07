import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/i18n/i18n";
import { useTheme } from "@/theme/theme";
import { FOOTER_COLS, NAV_LINKS } from "@/pages/home/data";
import { HomeIcon } from "@/pages/home/icons";
import { useHomeMotion } from "@/pages/home/useHomeMotion";
import { HeroSection } from "@/pages/home/HeroSection";
import { ModulesSection } from "@/pages/home/ModulesSection";
import { AiRoomSection, ArchSection, CtaSection, FlowSection, SafetySection, ValueSection } from "@/pages/home/ContentSections";
import "@/pages/home/home.css";

/** 顶部品牌标识（mark + 中英文字标）。footer 处不展示中文「策舟」。 */
function Brand({ withCn = false }: { withCn?: boolean }) {
  const t = useT();
  return (
    <a className="logo" href="#top" aria-label="StratArk home">
      <img src="/mark.svg" alt="StratArk" className="mark" style={{ height: 30, width: "auto", display: "block", flex: "none" }} />
      <span className="wordmark">
        Strat<span className="ark">Ark</span>
      </span>
      {withCn && <span className="cn">{t("home.brandCn")}</span>}
    </a>
  );
}

/** 站点顶栏：滚动渐显背景 + 主题切换 + 登录 / 进入控制台。 */
function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const { resolved, setPref } = useTheme();
  const t = useT();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="container nav-inner">
        <Brand withCn />
        <nav className="nav-links">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {t(l.label)}
            </a>
          ))}
        </nav>
        <div className="nav-cta">
          <button className="icon-btn" aria-label={t("a11y.toggleTheme")} onClick={() => setPref(resolved === "light" ? "dark" : "light")}>
            <HomeIcon name={resolved === "light" ? "moon" : "sun"} strokeWidth={1.8} />
          </button>
          <Link className="btn btn-ghost btn-sm" to="/login">
            {t("home.nav.login")}
          </Link>
          <Link className="btn btn-primary btn-sm" to="/dashboard">
            {t("home.nav.console")} <span className="arr"><HomeIcon name="arrow-right" strokeWidth={2} /></span>
          </Link>
        </div>
      </div>
    </header>
  );
}

/** 站点页脚：品牌 + 三列链接 + 版权风险声明。 */
function SiteFooter() {
  const t = useT();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Brand />
          <p className="muted tiny">{t("home.footer.tagline")}</p>
        </div>
        <div className="footer-cols">
          {FOOTER_COLS.map((col) => (
            <div key={col.heading}>
              <h5>{t(col.heading)}</h5>
              {col.links.map((lnk) =>
                lnk.href.startsWith("#") ? (
                  <a key={lnk.label} href={lnk.href}>
                    {lnk.label.startsWith("home.") ? t(lnk.label) : lnk.label}
                  </a>
                ) : (
                  <Link key={lnk.label} to={lnk.href}>
                    {lnk.label.startsWith("home.") ? t(lnk.label) : lnk.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="container footer-bottom">
        <span className="tiny muted">© {t("home.footer.confidential")}</span>
        <span className="tiny muted">{t("home.footer.risk")}</span>
      </div>
    </footer>
  );
}

/** 官网首页（公开落地页，1:1 复刻设计稿 策舟 StratArk 官网.html）。 */
export function HomePage() {
  const scope = useRef<HTMLDivElement>(null);
  useHomeMotion(scope);

  return (
    <div className="site" ref={scope}>
      <div className="page-grad" />
      <SiteNav />
      <main id="top">
        <HeroSection />
        <ValueSection />
        <ModulesSection />
        <FlowSection />
        <AiRoomSection />
        <SafetySection />
        <ArchSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
