import { useRef, useState, type FormEvent, type RefObject } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useAuth } from "@/auth/auth";
import { startOAuthLogin } from "@/auth/oauth";
import { getEnabledOAuthProviders } from "@/config/oauth";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import type { OAuthProvider } from "@/types/auth";
import "@/pages/login/login.css";

/** 演示账号（与后端 scripts/seed.py 种子一致，密码统一为演示口令）。 */
const DEMO_PASSWORD = "strategy123";
const DEMO_LOGINS: { email: string; name: string; taglineKey: string }[] = [
  { email: "alex@stratark.io", name: "Alex Chen", taglineKey: "account.tagline.admin" },
  { email: "wei@stratark.io", name: "Wei Zhang", taglineKey: "account.tagline.free" },
  { email: "lin@stratark.io", name: "Lin Yu", taglineKey: "account.tagline.pro" },
];

function ArrowLeftIcon() {
  return (
    <svg className="lo-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M15 18l-6-6 6-6M9 12h12" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg className="lo-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M9 18l6-6-6-6M3 12h12" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24">
      <path
        fill="#fff"
        d="M21.35 11.1H12v3.2h5.35c-.25 1.5-1.7 4.4-5.35 4.4-3.2 0-5.8-2.65-5.8-5.9s2.6-5.9 5.8-5.9c1.8 0 3 .77 3.7 1.43l2.5-2.4C16.7 3.9 14.6 3 12 3 6.9 3 2.8 7.1 2.8 12s4.1 9 9.2 9c5.3 0 8.8-3.7 8.8-8.9 0-.6-.07-1-.15-1z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <rect x="2" y="2" width="9.2" height="9.2" fill="#F25022" />
      <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00" />
      <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF" />
      <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900" />
    </svg>
  );
}

function OAuthIcon({ provider }: { provider: OAuthProvider }) {
  return provider === "google" ? <GoogleIcon /> : <MicrosoftIcon />;
}

function resolveErrorMessage(err: unknown, t: (key: string) => string): string {
  if (!(err instanceof Error)) return t("login.oauthFailed");
  return err.message.startsWith("login.") ? t(err.message) : err.message;
}

/**
 * 登录页（特例：独立页，无侧栏/顶栏）。
 * 复刻设计稿 Login.html 的入场动画：logo / [data-lo] / [data-lf] 依次升起，
 * 策略曲线描边绘制，光晕缓慢漂移；reduced-motion 或无 GSAP 时直接可见。
 */
export function LoginPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const curveRef = useRef<SVGPathElement>(null);
  const [showPw, setShowPw] = useState(false);
  const [email, setEmail] = useState("alex@stratark.io");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [submitting, setSubmitting] = useState(false);
  const [oauthSubmitting, setOauthSubmitting] = useState<OAuthProvider | null>(null);
  const navigate = useNavigate();
  const t = useT();
  const ui = useUI();
  const { login } = useAuth();
  const oauthProviders = getEnabledOAuthProviders();

  const signIn = async (emailValue: string, passwordValue: string) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await login({ email: emailValue, password: passwordValue });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : t("login.failed"), "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void signIn(email, password);
  };

  const loginAs = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    void signIn(demoEmail, DEMO_PASSWORD);
  };

  const loginWithOAuth = async (provider: OAuthProvider) => {
    if (oauthSubmitting) return;
    setOauthSubmitting(provider);
    try {
      await startOAuthLogin(provider);
    } catch (err) {
      setOauthSubmitting(null);
      ui.toast(resolveErrorMessage(err, t), "danger");
    }
  };

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const curve = curveRef.current;
      if (reduce) {
        root.querySelectorAll<HTMLElement>("[data-lo],[data-lf]").forEach((el) => (el.style.opacity = "1"));
        if (curve) curve.style.strokeDashoffset = "0";
        return;
      }
      gsap.defaults({ ease: "power3.out" });

      const tl = gsap.timeline({ delay: 0.1 });
      tl.fromTo(".lo-brand .logo", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.5 })
        .fromTo("[data-lo]", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, "-=0.2")
        .fromTo("[data-lf]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }, "-=0.5");

      // 描边绘制策略曲线
      if (curve) {
        const len = curve.getTotalLength();
        gsap.set(curve, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(curve, { strokeDashoffset: 0, duration: 1.8, ease: "power2.out" }, 0.3);
        gsap.to(".lo-glow", { x: 30, y: -20, duration: 8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      }

      // 安全兜底：rAF 被节流时强制显示表单（避免登录区卡在 opacity:0）。参见 [[gsap-entrance-safety-net]]
      const timer = window.setTimeout(() => {
        if (gsap.ticker.frame < 6) {
          tl.kill();
          root.querySelectorAll<HTMLElement>("[data-lo],[data-lf],.lo-brand .logo").forEach((el) =>
            gsap.set(el, { opacity: 1, y: 0 }),
          );
          if (curve) gsap.set(curve, { strokeDashoffset: 0 });
        }
      }, 1500);
      return () => window.clearTimeout(timer);
    },
    { scope: rootRef as RefObject<HTMLElement> },
  );

  return (
    <div className="pg-login" ref={rootRef}>
      <div className="login">
        {/* ---- brand panel ---- */}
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
            <p data-lo>
              {t("login.heroSub")}
            </p>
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

        {/* ---- form panel ---- */}
        <div className="lo-form-wrap">
          <Link className="back-home" to="/">
            <ArrowLeftIcon />
            {t("login.backHome")}
          </Link>
          <div className="lo-form">
            <h2 data-lf>{t("login.welcome")}</h2>
            <p className="sub" data-lf>
              {t("login.subtitle")}
            </p>

            {oauthProviders.length > 0 && (
              <div className="lo-sso" data-lf>
                {oauthProviders.map((provider) => (
                  <button
                    key={provider.provider}
                    type="button"
                    className="sso-btn"
                    disabled={submitting || oauthSubmitting !== null}
                    onClick={() => void loginWithOAuth(provider.provider)}
                  >
                    <OAuthIcon provider={provider.provider} />
                    {oauthSubmitting === provider.provider ? t("login.oauthSubmitting") : provider.label}
                  </button>
                ))}
              </div>
            )}
            {oauthProviders.length > 0 && (
              <div className="lo-or" data-lf>
                {t("login.emailLogin")}
              </div>
            )}

            <form onSubmit={onSubmit}>
              <div className="field" data-lf>
                <label>{t("login.email")}</label>
                <div className="inp">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="field" data-lf>
                <label>{t("login.password")}</label>
                <div className="inp">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  <input
                    type={showPw ? "text" : "password"}
                    id="pw"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <span className="eye" id="eye" aria-label={t("a11y.togglePassword")} onClick={() => setShowPw((v) => !v)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                </div>
              </div>
              <div className="lo-row" data-lf>
                <label>
                  <input type="checkbox" style={{ accentColor: "var(--brand)" }} defaultChecked /> {t("login.remember")}
                </label>
                <a href="#">{t("login.forgot")}</a>
              </div>
              <button type="submit" className="btn btn-primary" data-lf style={{ width: "100%" }} disabled={submitting}>
                {submitting ? t("login.submitting") : t("login.submit")}
                <ArrowRightIcon />
              </button>
            </form>

            <div className="lo-foot" data-lf>
              {t("login.noAccount")} <a href="#">{t("login.trial")} <ArrowRightIcon /></a>
            </div>

            <div className="lo-demo" data-lf>
              <div className="lo-demo-t">{t("login.demoAccounts")}</div>
              <div className="lo-demo-grid">
                {DEMO_LOGINS.map((a) => (
                  <button key={a.email} type="button" className="lo-demo-btn" disabled={submitting} onClick={() => loginAs(a.email)}>
                    <span className="lo-demo-av">{a.name.charAt(0)}</span>
                    <span className="lo-demo-meta">
                      <b>{a.name}</b>
                      <small>{t(a.taglineKey)}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="risk-strip lo-risk" data-lf>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
              <p className="risk-note">{t("login.riskNote")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
