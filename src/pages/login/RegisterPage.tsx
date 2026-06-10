import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useAuth } from "@/auth/auth";
import { requestOtp } from "@/api/auth";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { AuthBrandPanel } from "@/pages/login/AuthBrandPanel";
import "@/pages/login/login.css";

const OTP_RESEND_SECONDS = 60;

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

/**
 * 注册页（特例：独立页，无侧栏/顶栏，复用登录页样式与品牌区）。
 * 流程：显示名 + 邮箱 + 邮箱验证码 + 密码 → /auth/register → 直接签发会话进入控制台。
 * 角色由后端按管理员邮箱白名单判定（白名单内自动为管理员，其余为普通用户）。
 */
export function RegisterPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const curveRef = useRef<SVGPathElement>(null);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendLeft, setResendLeft] = useState(0);
  const navigate = useNavigate();
  const t = useT();
  const ui = useUI();
  const { register } = useAuth();

  useEffect(() => {
    if (resendLeft <= 0) return;
    const timer = window.setInterval(() => setResendLeft((v) => v - 1), 1000);
    return () => window.clearInterval(timer);
  }, [resendLeft]);

  const sendOtp = async () => {
    if (sendingOtp || resendLeft > 0) return;
    if (!email.trim()) {
      ui.toast(t("register.emailRequired"), "danger");
      return;
    }
    setSendingOtp(true);
    try {
      await requestOtp({ email: email.trim(), purpose: "register" });
      setResendLeft(OTP_RESEND_SECONDS);
      ui.toast(t("register.otpSent"), "ok");
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : t("register.otpFailed"), "danger");
    } finally {
      setSendingOtp(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (password !== confirmPassword) {
      ui.toast(t("register.passwordMismatch"), "danger");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        email: email.trim(),
        password,
        displayName: displayName.trim(),
        otp: otp.trim(),
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : t("register.failed"), "danger");
    } finally {
      setSubmitting(false);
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

      if (curve) {
        const len = curve.getTotalLength();
        gsap.set(curve, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(curve, { strokeDashoffset: 0, duration: 1.8, ease: "power2.out" }, 0.3);
        gsap.to(".lo-glow", { x: 30, y: -20, duration: 8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      }

      // 安全兜底：rAF 被节流时强制显示表单（避免注册区卡在 opacity:0）。参见 [[gsap-entrance-safety-net]]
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
        <AuthBrandPanel curveRef={curveRef} />

        {/* ---- form panel ---- */}
        <div className="lo-form-wrap">
          <Link className="back-home" to="/login">
            <ArrowLeftIcon />
            {t("register.backLogin")}
          </Link>
          <div className="lo-form">
            <h2 data-lf>{t("register.title")}</h2>
            <p className="sub" data-lf>
              {t("register.subtitle")}
            </p>

            <form onSubmit={(e) => void onSubmit(e)}>
              <div className="field" data-lf>
                <label>{t("register.displayName")}</label>
                <div className="inp">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
                  </svg>
                  <input
                    type="text"
                    placeholder={t("register.displayNamePlaceholder")}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="nickname"
                    required
                  />
                </div>
              </div>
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
                    required
                  />
                </div>
              </div>
              <div className="field" data-lf>
                <label>{t("register.otp")}</label>
                <div className="inp">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <rect x="3" y="8" width="18" height="12" rx="2" />
                    <path d="M7 8V6a5 5 0 0 1 10 0v2" />
                    <path d="M12 13v3" />
                  </svg>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={t("register.otpPlaceholder")}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    autoComplete="one-time-code"
                    required
                  />
                  <button
                    type="button"
                    className="otp-send"
                    disabled={sendingOtp || resendLeft > 0}
                    onClick={() => void sendOtp()}
                  >
                    {sendingOtp
                      ? t("register.otpSending")
                      : resendLeft > 0
                        ? t("register.otpResend").replace("{s}", String(resendLeft))
                        : t("register.otpSend")}
                  </button>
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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                  <span className="eye" aria-label={t("a11y.togglePassword")} onClick={() => setShowPw((v) => !v)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                </div>
              </div>
              <div className="field" data-lf>
                <label>{t("register.confirmPassword")}</label>
                <div className="inp">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    <path d="m9 16 2 2 4-4" />
                  </svg>
                  <input
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                data-lf
                style={{ width: "100%", marginTop: 6 }}
                disabled={submitting}
              >
                {submitting ? t("register.submitting") : t("register.submit")}
                <ArrowRightIcon />
              </button>
            </form>

            <div className="lo-foot" data-lf>
              {t("register.hasAccount")}{" "}
              <Link to="/login">
                {t("register.toLogin")} <ArrowRightIcon />
              </Link>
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
