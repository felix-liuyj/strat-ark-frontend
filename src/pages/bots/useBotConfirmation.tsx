import { createRef } from "react";
import { sessionScope } from "@/auth/session";
import { useT } from "@/i18n/i18n";
import { useUI } from "@/ui/UIProvider";
import type { BotAction } from "@/types/bots";

export function useBotConfirmation() {
  const ui = useUI();
  const t = useT();
  return (title: string, body: string, okText: string, live: boolean, submit: (action: BotAction) => void) => {
    const scope = sessionScope();
    const code = createRef<HTMLInputElement>();
    ui.modal({
      title,
      tone: live ? "danger" : "warn",
      content: <>
        <p>{body}</p>
        {live && <label className="fg">
          {t("bots.verifyLive")}
          <input ref={code} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
            maxLength={6} placeholder={t("user.totpCodePlaceholder")} />
        </label>}
      </>,
      buttons: [
        { label: t("common.cancel") },
        {
          label: okText, danger: live, primary: !live,
          onClick: () => {
            if (sessionScope() !== scope) return;
            if (code.current && !code.current.reportValidity()) return false;
            submit(live ? { confirmedLive: true, totpCode: code.current?.value || undefined } : {});
          },
        },
      ],
    });
  };
}
