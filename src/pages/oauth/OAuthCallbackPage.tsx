import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { exchangeOAuthCode, VerificationRequired } from "@/api/auth";
import { LoginVerification } from "@/pages/login/LoginVerification";
import { bindOAuth } from "@/api/user";
import { consumeOAuthCallback } from "@/auth/oauth";
import { getStoredUser, setSession } from "@/auth/session";
import { useT } from "@/i18n/i18n";
import { useUI } from "@/ui/UIProvider";
import "@/pages/login/login.css";

function resolveErrorMessage(err: unknown, t: (key: string) => string): string {
  if (!(err instanceof Error)) return t("login.oauthFailed");
  return err.message.startsWith("login.") ? t(err.message) : err.message;
}

export function OAuthCallbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT();
  const ui = useUI();
  const consumed = useRef(false);
  const [challenge, setChallenge] = useState("");

  useEffect(() => {
    if (consumed.current) return;
    consumed.current = true;
    void finishLogin();
  }, []);

  async function finishLogin(): Promise<void> {
    const security = "/user?tab=security";
    let fallback = getStoredUser() ? security : "/login";
    window.history.replaceState(window.history.state, "", window.location.pathname);
    try {
      const { linkUserId, ...payload } = consumeOAuthCallback(location.search);
      if (linkUserId !== undefined) {
        if (getStoredUser()?.id !== linkUserId) throw new Error("login.oauthExpired");
        const result = await bindOAuth({ ...payload, userId: linkUserId });
        if (!result.bound || getStoredUser()?.id !== linkUserId) throw new Error("login.oauthExpired");
        ui.toast(t("user.linkedToast"));
        navigate(security, { replace: true });
        return;
      }
      fallback = "/login";
      setSession(await exchangeOAuthCode(payload));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof VerificationRequired) {
        setChallenge(err.challenge);
        return;
      }
      ui.toast(resolveErrorMessage(err, t), "danger");
      navigate(fallback, { replace: true });
    }
  }

  return (
    <div className="pg-login">
      <div className="login">
        <div className="lo-brand">
          <div className="grid-bg" />
          <div className="lo-glow" />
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
            <span className="eyebrow">{t("login.eyebrow")}</span>
            <h1>{t("login.oauthCallbackTitle")}</h1>
            <p>{t("login.oauthCallbackSub")}</p>
          </div>
        </div>
        <div className="lo-form-wrap">
          {challenge ? <LoginVerification challenge={challenge} onCancel={() => navigate("/login", { replace: true })} /> : <div className="lo-form">
            <h2>{t("login.oauthProcessing")}</h2>
            <p className="sub">{t("login.oauthProcessingSub")}</p>
          </div>}
        </div>
      </div>
    </div>
  );
}
