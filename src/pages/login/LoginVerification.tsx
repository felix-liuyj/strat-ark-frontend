import { useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { verifyLogin } from "@/api/auth";
import { setSession } from "@/auth/session";
import { useT } from "@/i18n/i18n";
import { useUI } from "@/ui/UIProvider";

interface VerificationProps {
  challenge: string;
  onCancel: () => void;
  remember?: boolean;
}

export function LoginVerification({ challenge, onCancel, remember }: VerificationProps) {
  const t = useT();
  const ui = useUI();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !input.current) return;
    setBusy(true);
    try {
      const session = await verifyLogin(challenge, input.current.value);
      if (!input.current) return;
      setSession(session, remember);
      navigate("/dashboard", { replace: true });
    } catch {
      if (!input.current) return;
      ui.toast(t("login.verifyAgain"), "danger");
      onCancel();
    }
  }

  return (
    <form className="lo-form" onSubmit={submit}>
      <h2>{t("user.twoFactorSection")}</h2>
      <div className="field">
        <label htmlFor="login-totp">{t("user.totp")}</label>
        <div className="inp">
          <input id="login-totp" ref={input} inputMode="numeric" autoComplete="one-time-code" autoFocus
            pattern="[0-9]{6}" maxLength={6} required placeholder={t("user.totpCodePlaceholder")} />
        </div>
      </div>
      <button className="btn btn-primary" disabled={busy} type="submit">
        {busy ? t("login.submitting") : t("common.confirm")}
      </button>
      <button className="btn btn-ghost" disabled={busy} type="button" onClick={onCancel}>{t("common.cancel")}</button>
    </form>
  );
}
