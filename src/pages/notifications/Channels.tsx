import type { ReactNode } from "react";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Switch } from "@/components/Switch";
import { CHANNELS, type ChannelKind, type ChannelRow } from "@/pages/notifications/data";

/* 渠道图标（内嵌 SVG，按 kind 渲染）。 */
const CHANNEL_ICON: Record<ChannelKind, ReactNode> = {
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  telegram: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />,
  lark: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  slack: (
    <>
      <path d="M8 3v6M8 15v6M15 3v6M15 15v6" />
      <path d="M3 8h6M15 8h6M3 15h6M15 15h6" />
    </>
  ),
  discord: (
    <>
      <path d="M8.5 12h.01M15.5 12h.01" />
      <path d="M18 7a14 14 0 0 0-4-1l-.5 1a10 10 0 0 0-3 0L10 6a14 14 0 0 0-4 1C3.5 10 3 13.5 3 17a13 13 0 0 0 4 2l1-1.6" />
      <path d="M16 17.4 17 19a13 13 0 0 0 4-2c0-3.5-.5-7-3-10" />
    </>
  ),
  webhook: (
    <>
      <path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" />
      <path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" />
    </>
  ),
  sms: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 17h6M8 7h8M8 11h5" />
    </>
  ),
  apppush: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </>
  ),
};

function GearIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9M4.6 9a1.7 1.7 0 0 0-.3-1.9" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}

/** 按渠道类型渲染匹配的配置表单。 */
function ChannelConfig({ kind, t }: { kind: ChannelKind; t: (s: string) => string }) {
  if (kind === "web") {
    return (
      <>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("notif.cfgDesktop")}</div>
            <div className="sr-d">{t("notif.cfgDesktopDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("notif.cfgSound")}</div>
            <div className="sr-d">{t("notif.cfgSoundDesc")}</div>
          </div>
          <Switch />
        </div>
        <div className="fg" style={{ marginTop: 4 }}>
          <label>{t("notif.cfgRetention")}</label>
          <select>
            <option>{t("notif.cfgRetain30")}</option>
            <option>{t("notif.cfgRetain90")}</option>
            <option>{t("notif.cfgRetainForever")}</option>
          </select>
        </div>
      </>
    );
  }
  if (kind === "email") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("notif.cfgRecipient")}</label>
          <input defaultValue="alex@stratark.io" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgFrequency")}</label>
          <select>
            <option>{t("notif.cfgFreqRealtime")}</option>
            <option>{t("notif.cfgFreqDaily")}</option>
            <option>{t("notif.cfgFreqWeekly")}</option>
          </select>
        </div>
        <div className="fg">
          <label>{t("notif.cfgDigestTime")}</label>
          <input defaultValue="09:00" />
        </div>
      </div>
    );
  }
  if (kind === "telegram") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("notif.cfgBotToken")}</label>
          <input type="password" defaultValue="bot••••••••:AA••••" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgChatId")}</label>
          <input defaultValue="@stratark_alex" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgMsgFormat")}</label>
          <select>
            <option>{t("notif.cfgFormatCompact")}</option>
            <option>{t("notif.cfgFormatDetailed")}</option>
          </select>
        </div>
      </div>
    );
  }
  if (kind === "lark") {
    return (
      <div className="form-grid">
        <div className="fg">
          <label>{t("notif.cfgLarkWebhook")}</label>
          <input defaultValue="https://open.feishu.cn/open-apis/bot/v2/hook/••••" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgSigningSecret")} Secret</label>
          <input type="password" defaultValue="••••••••" />
        </div>
      </div>
    );
  }
  if (kind === "discord") {
    return (
      <div className="form-grid">
        <div className="fg">
          <label>{t("notif.cfgWebhookUrl")}</label>
          <input defaultValue="https://discord.com/api/webhooks/••••" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgUsernameOverride")}</label>
          <input defaultValue="StratArk" />
        </div>
      </div>
    );
  }
  if (kind === "slack") {
    return (
      <div className="form-grid">
        <div className="fg">
          <label>{t("notif.cfgSlackWebhook")}</label>
          <input defaultValue="https://hooks.slack.com/services/••••" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgSlackChannel")}</label>
          <input defaultValue="#trading-alerts" />
        </div>
        <div className="fg">
          <label>{t("notif.cfgUsernameOverride")}</label>
          <input defaultValue="StratArk" />
        </div>
      </div>
    );
  }
  if (kind === "sms") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg">
          <label>{t("notif.cfgSmsProvider")}</label>
          <select>
            <option>Twilio</option>
            <option>Aliyun SMS</option>
          </select>
        </div>
        <div className="fg">
          <label>{t("notif.cfgPhoneNumber")}</label>
          <input defaultValue="+1 ••• ••• 0198" />
        </div>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("notif.cfgSmsTemplate")}</label>
          <input defaultValue="risk_alert_short" />
        </div>
      </div>
    );
  }
  if (kind === "apppush") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg">
          <label>{t("notif.cfgPushPlatform")}</label>
          <select>
            <option>Web Push</option>
            <option>Firebase Cloud Messaging</option>
            <option>Apple Push Notification service</option>
          </select>
        </div>
        <div className="fg">
          <label>{t("notif.cfgPushAudience")}</label>
          <select>
            <option>{t("notif.cfgAudienceAllDevices")}</option>
            <option>{t("notif.cfgAudienceCurrentDevice")}</option>
          </select>
        </div>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("notif.cfgPushPriority")}</label>
          <select>
            <option>{t("notif.cfgPriorityNormal")}</option>
            <option>{t("notif.cfgPriorityHigh")}</option>
          </select>
        </div>
      </div>
    );
  }
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("notif.cfgCallbackUrl")} URL</label>
        <input defaultValue="https://api.example.com/hooks/stratark" />
      </div>
      <div className="fg">
        <label>{t("notif.cfgMethod")}</label>
        <select>
          <option>POST</option>
          <option>PUT</option>
        </select>
      </div>
      <div className="fg">
        <label>{t("notif.cfgContentType")}</label>
        <select>
          <option>application/json</option>
          <option>application/x-www-form-urlencoded</option>
        </select>
      </div>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("notif.cfgSigningSecret")} Secret</label>
        <input type="password" defaultValue="whsec_••••••••" />
      </div>
    </div>
  );
}

/** 通知渠道卡：每行 hover 显示设置按钮，点击打开该渠道类型的专属配置弹窗。 */
export function ChannelsCard() {
  const ui = useUI();
  const t = useT();

  const openConfig = (c: ChannelRow) => {
    ui.modal({
      title: `${t(c.name)} · ${t("notif.channelConfig")}`,
      subtitle: t("notif.channelConfigSubtitle"),
      tone: "brand",
      icon: <GearIcon size={22} />,
      content: <ChannelConfig kind={c.kind} t={t} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("notif.sendTest"),
          onClick: () => {
            ui.toast(`${t(c.name)} · ${t("notif.testSentToast")}`, "ok");
            return false;
          },
        },
        {
          label: t("notif.saveChannel"),
          primary: true,
          onClick: () => ui.toast(`${t(c.name)} · ${t("notif.configSavedToast")}`, "ok"),
        },
      ],
    });
  };

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("notif.channels")}</h3>
      </div>
      {CHANNELS.map((c) => (
        <div className="ch" key={c.kind}>
          <span className="ch-ic">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
              {CHANNEL_ICON[c.kind]}
            </svg>
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="ch-n">{t(c.name)}</div>
            <div className="ch-s">{t(c.sub)}</div>
          </div>
          <button className="ch-set" onClick={() => openConfig(c)} aria-label={`${t(c.name)} ${t("notif.channelConfig")}`} title={t("notif.channelConfig")}>
            <GearIcon />
          </button>
          <Switch defaultOn={c.on} aria-label={t(c.name)} />
        </div>
      ))}
    </div>
  );
}
