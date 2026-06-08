import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { exchangeOAuthCode } from "@/api/auth";
import { consumeOAuthCallback } from "@/auth/oauth";
import { setSession } from "@/auth/session";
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

  useEffect(() => {
    if (consumed.current) return;
    consumed.current = true;
    void finishLogin();
  }, []);

  async function finishLogin(): Promise<void> {
    try {
      const payload = consumeOAuthCallback(location.search);
      setSession(await exchangeOAuthCode(payload));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      ui.toast(resolveErrorMessage(err, t), "danger");
      navigate("/login", { replace: true });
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
          <div className="lo-form">
            <h2>{t("login.oauthProcessing")}</h2>
            <p className="sub">{t("login.oauthProcessingSub")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
