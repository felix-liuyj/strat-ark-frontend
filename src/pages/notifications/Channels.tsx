import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createNotificationChannel,
  listNotificationChannels,
  sendNotificationChannelTest,
  updateNotificationChannel,
} from "@/api/notifications";
import { useAuth } from "@/auth/auth";
import { Switch } from "@/components/Switch";
import { useT } from "@/i18n/i18n";
import { CHANNELS, type ChannelRow } from "@/pages/notifications/data";
import { useUI } from "@/ui/UIProvider";
import type { ChannelKind, NotificationChannel } from "@/types/notifications";

const STORE_PREFIX = "stratark:notification-channels";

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

function defaultConfig(kind: ChannelKind): Record<string, unknown> {
  if (kind === "web") return { desktop: true, sound: false, retention: "30d" };
  if (kind === "email") return { inbox: "", frequency: "realtime", digestTime: "09:00" };
  if (kind === "telegram") return { botToken: "", chatId: "", format: "compact" };
  if (kind === "lark") return { webhookUrl: "", secret: "" };
  if (kind === "slack") return { webhookUrl: "", channel: "", username: "StratArk" };
  if (kind === "discord") return { webhookUrl: "", username: "StratArk" };
  if (kind === "webhook") return { url: "", method: "POST", contentType: "application/json", secret: "" };
  if (kind === "sms") return { provider: "Twilio", phone: "", template: "risk_alert_short" };
  return { platform: "webpush", audience: "all_devices", priority: "normal", deviceToken: "" };
}

function defaultChannel(row: ChannelRow): NotificationChannel {
  return {
    channelKind: row.kind,
    config: defaultConfig(row.kind),
    displayName: row.name,
    isEnabled: row.on,
    subtitle: row.sub,
  };
}

function normalizeChannels(items: NotificationChannel[]): NotificationChannel[] {
  const byKind = new Map(items.map((item) => [item.channelKind, item]));
  return CHANNELS.map((row) => ({ ...defaultChannel(row), ...byKind.get(row.kind) }));
}

function readStoredChannels(userId: string): NotificationChannel[] {
  try {
    const raw = localStorage.getItem(`${STORE_PREFIX}:${userId}`);
    if (raw) return normalizeChannels(JSON.parse(raw) as NotificationChannel[]);
  } catch {
    /* ignore */
  }
  return CHANNELS.map(defaultChannel);
}

function writeStoredChannels(userId: string, channels: NotificationChannel[]): void {
  try {
    localStorage.setItem(`${STORE_PREFIX}:${userId}`, JSON.stringify(channels));
  } catch {
    /* ignore */
  }
}

function textConfig(config: Record<string, unknown>, key: string): string {
  const value = config[key];
  return typeof value === "string" ? value : "";
}

function boolConfig(config: Record<string, unknown>, key: string): boolean {
  return config[key] === true;
}

function renderSubtitle(value: string, t: (key: string) => string): string {
  if (!value) return t("notif.chUnbound");
  return value.startsWith("notif.") ? t(value) : value;
}

function channelLabel(channel: NotificationChannel, t: (key: string) => string): string {
  const meta = CHANNELS.find((item) => item.kind === channel.channelKind);
  return t(meta?.name ?? channel.displayName);
}

function deriveSubtitle(kind: ChannelKind, config: Record<string, unknown>, fallback: string): string {
  if (kind === "email") return textConfig(config, "inbox") || fallback;
  if (kind === "telegram") return textConfig(config, "chatId") || fallback;
  if (kind === "sms") return textConfig(config, "phone") || fallback;
  if (kind === "slack") return textConfig(config, "channel") || fallback;
  if (kind === "webhook") return textConfig(config, "url") || fallback;
  if (["lark", "discord"].includes(kind)) return textConfig(config, "webhookUrl") || fallback;
  return fallback;
}

interface ChannelConfigProps {
  channel: NotificationChannel;
  onDraftChange: (config: Record<string, unknown>) => void;
}

function ChannelConfig({ channel, onDraftChange }: ChannelConfigProps) {
  const t = useT();
  const [config, setConfig] = useState<Record<string, unknown>>({ ...defaultConfig(channel.channelKind), ...channel.config });

  useEffect(() => onDraftChange(config), [config, onDraftChange]);

  const setValue = (key: string, value: unknown) => setConfig((current) => ({ ...current, [key]: value }));
  const text = (key: string) => textConfig(config, key);

  if (channel.channelKind === "web") {
    return (
      <>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("notif.cfgDesktop")}</div>
            <div className="sr-d">{t("notif.cfgDesktopDesc")}</div>
          </div>
          <Switch checked={boolConfig(config, "desktop")} onChange={(next) => setValue("desktop", next)} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("notif.cfgSound")}</div>
            <div className="sr-d">{t("notif.cfgSoundDesc")}</div>
          </div>
          <Switch checked={boolConfig(config, "sound")} onChange={(next) => setValue("sound", next)} />
        </div>
        <div className="fg" style={{ marginTop: 4 }}>
          <label>{t("notif.cfgRetention")}</label>
          <select value={text("retention") || "30d"} onChange={(event) => setValue("retention", event.target.value)}>
            <option value="30d">{t("notif.cfgRetain30")}</option>
            <option value="90d">{t("notif.cfgRetain90")}</option>
            <option value="forever">{t("notif.cfgRetainForever")}</option>
          </select>
        </div>
      </>
    );
  }
  if (channel.channelKind === "email") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("notif.cfgRecipient")}</label>
          <input value={text("inbox")} onChange={(event) => setValue("inbox", event.target.value)} />
        </div>
        <div className="fg">
          <label>{t("notif.cfgFrequency")}</label>
          <select value={text("frequency") || "realtime"} onChange={(event) => setValue("frequency", event.target.value)}>
            <option value="realtime">{t("notif.cfgFreqRealtime")}</option>
            <option value="daily">{t("notif.cfgFreqDaily")}</option>
            <option value="weekly">{t("notif.cfgFreqWeekly")}</option>
          </select>
        </div>
        <div className="fg">
          <label>{t("notif.cfgDigestTime")}</label>
          <input value={text("digestTime")} onChange={(event) => setValue("digestTime", event.target.value)} />
        </div>
      </div>
    );
  }
  if (channel.channelKind === "telegram") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("notif.cfgBotToken")}</label>
          <input type="password" value={text("botToken")} onChange={(event) => setValue("botToken", event.target.value)} />
        </div>
        <div className="fg">
          <label>{t("notif.cfgChatId")}</label>
          <input value={text("chatId")} onChange={(event) => setValue("chatId", event.target.value)} />
        </div>
        <div className="fg">
          <label>{t("notif.cfgMsgFormat")}</label>
          <select value={text("format") || "compact"} onChange={(event) => setValue("format", event.target.value)}>
            <option value="compact">{t("notif.cfgFormatCompact")}</option>
            <option value="detailed">{t("notif.cfgFormatDetailed")}</option>
          </select>
        </div>
      </div>
    );
  }
  if (["lark", "discord", "slack"].includes(channel.channelKind)) {
    return <RobotWebhookConfig channel={channel} config={config} setValue={setValue} />;
  }
  if (channel.channelKind === "sms") {
    return <SmsConfig config={config} setValue={setValue} />;
  }
  if (channel.channelKind === "apppush") {
    return <AppPushConfig config={config} setValue={setValue} />;
  }
  return <WebhookConfig config={config} setValue={setValue} />;
}

function RobotWebhookConfig({
  channel,
  config,
  setValue,
}: {
  channel: NotificationChannel;
  config: Record<string, unknown>;
  setValue: (key: string, value: unknown) => void;
}) {
  const t = useT();
  const webhookLabel = channel.channelKind === "slack" ? "notif.cfgSlackWebhook" : channel.channelKind === "lark" ? "notif.cfgLarkWebhook" : "notif.cfgWebhookUrl";
  return (
    <div className="form-grid">
      <div className="fg">
        <label>{t(webhookLabel)}</label>
        <input value={textConfig(config, "webhookUrl")} onChange={(event) => setValue("webhookUrl", event.target.value)} />
      </div>
      {channel.channelKind === "slack" && (
        <div className="fg">
          <label>{t("notif.cfgSlackChannel")}</label>
          <input value={textConfig(config, "channel")} onChange={(event) => setValue("channel", event.target.value)} />
        </div>
      )}
      {channel.channelKind !== "lark" && (
        <div className="fg">
          <label>{t("notif.cfgUsernameOverride")}</label>
          <input value={textConfig(config, "username")} onChange={(event) => setValue("username", event.target.value)} />
        </div>
      )}
      {channel.channelKind === "lark" && (
        <div className="fg">
          <label>{t("notif.cfgSigningSecret")}</label>
          <input type="password" value={textConfig(config, "secret")} onChange={(event) => setValue("secret", event.target.value)} />
        </div>
      )}
    </div>
  );
}

function SmsConfig({ config, setValue }: { config: Record<string, unknown>; setValue: (key: string, value: unknown) => void }) {
  const t = useT();
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="fg">
        <label>{t("notif.cfgSmsProvider")}</label>
        <select value={textConfig(config, "provider") || "Twilio"} onChange={(event) => setValue("provider", event.target.value)}>
          <option value="Twilio">{t("notif.cfgProviderTwilio")}</option>
          <option value="Aliyun SMS">{t("notif.cfgProviderAliyunSms")}</option>
        </select>
      </div>
      <div className="fg">
        <label>{t("notif.cfgPhoneNumber")}</label>
        <input value={textConfig(config, "phone")} onChange={(event) => setValue("phone", event.target.value)} />
      </div>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("notif.cfgSmsTemplate")}</label>
        <input value={textConfig(config, "template")} onChange={(event) => setValue("template", event.target.value)} />
      </div>
    </div>
  );
}

function AppPushConfig({ config, setValue }: { config: Record<string, unknown>; setValue: (key: string, value: unknown) => void }) {
  const t = useT();
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="fg">
        <label>{t("notif.cfgPushPlatform")}</label>
        <select value={textConfig(config, "platform") || "webpush"} onChange={(event) => setValue("platform", event.target.value)}>
          <option value="webpush">{t("notif.cfgPushWeb")}</option>
          <option value="fcm">{t("notif.cfgPushFcm")}</option>
          <option value="apns">{t("notif.cfgPushApns")}</option>
        </select>
      </div>
      <div className="fg">
        <label>{t("notif.cfgPushAudience")}</label>
        <select value={textConfig(config, "audience") || "all_devices"} onChange={(event) => setValue("audience", event.target.value)}>
          <option value="all_devices">{t("notif.cfgAudienceAllDevices")}</option>
          <option value="current_device">{t("notif.cfgAudienceCurrentDevice")}</option>
        </select>
      </div>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("notif.cfgPushPriority")}</label>
        <select value={textConfig(config, "priority") || "normal"} onChange={(event) => setValue("priority", event.target.value)}>
          <option value="normal">{t("notif.cfgPriorityNormal")}</option>
          <option value="high">{t("notif.cfgPriorityHigh")}</option>
        </select>
      </div>
    </div>
  );
}

function WebhookConfig({ config, setValue }: { config: Record<string, unknown>; setValue: (key: string, value: unknown) => void }) {
  const t = useT();
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("notif.cfgCallbackUrl")} URL</label>
        <input value={textConfig(config, "url")} onChange={(event) => setValue("url", event.target.value)} />
      </div>
      <div className="fg">
        <label>{t("notif.cfgMethod")}</label>
        <select value={textConfig(config, "method") || "POST"} onChange={(event) => setValue("method", event.target.value)}>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
        </select>
      </div>
      <div className="fg">
        <label>{t("notif.cfgContentType")}</label>
        <select value={textConfig(config, "contentType") || "application/json"} onChange={(event) => setValue("contentType", event.target.value)}>
          <option value="application/json">application/json</option>
          <option value="application/x-www-form-urlencoded">application/x-www-form-urlencoded</option>
        </select>
      </div>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("notif.cfgSigningSecret")}</label>
        <input type="password" value={textConfig(config, "secret")} onChange={(event) => setValue("secret", event.target.value)} />
      </div>
    </div>
  );
}

export function ChannelsCard() {
  const { user } = useAuth();
  const ui = useUI();
  const t = useT();
  const [channels, setChannels] = useState<NotificationChannel[]>(() => readStoredChannels(user.id));

  useEffect(() => {
    let canceled = false;
    setChannels(readStoredChannels(user.id));
    listNotificationChannels()
      .then((remote) => {
        if (!canceled) setChannels(normalizeChannels(remote));
      })
      .catch(() => undefined);
    return () => {
      canceled = true;
    };
  }, [user.id]);

  useEffect(() => writeStoredChannels(user.id, channels), [channels, user.id]);

  const channelMap = useMemo(() => new Map(channels.map((channel) => [channel.channelKind, channel])), [channels]);

  const replaceChannel = (next: NotificationChannel) => {
    setChannels((current) => current.map((channel) => (channel.channelKind === next.channelKind ? next : channel)));
  };

  const persistChannel = async (channel: NotificationChannel) => {
    replaceChannel(channel);
    try {
      const saved = channel.id
        ? await updateNotificationChannel(channel.id, {
            config: channel.config,
            isEnabled: channel.isEnabled,
            subtitle: channel.subtitle,
          })
        : await createNotificationChannel({
            channelKind: channel.channelKind,
            config: channel.config,
            displayName: channel.displayName,
            isEnabled: channel.isEnabled,
            subtitle: channel.subtitle,
          });
      replaceChannel(saved);
    } catch {
      /* 本地 mock 账号没有真实 token 时仍保持当前用户本地配置。 */
    }
  };

  const openConfig = (channel: NotificationChannel) => {
    let draft = channel.config;
    const label = channelLabel(channel, t);
    ui.modal({
      title: `${label} · ${t("notif.channelConfig")}`,
      subtitle: t("notif.channelConfigSubtitle"),
      tone: "brand",
      icon: <GearIcon size={22} />,
      content: <ChannelConfig channel={channel} onDraftChange={(next) => { draft = next; }} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("notif.sendTest"),
          onClick: () => {
            if (channel.id) void sendNotificationChannelTest(channel.id).catch(() => undefined);
            ui.toast(`${label} · ${t("notif.testSentToast")}`, "ok");
            return false;
          },
        },
        {
          label: t("notif.saveChannel"),
          primary: true,
          onClick: () => {
            const subtitle = deriveSubtitle(channel.channelKind, draft, channel.subtitle);
            void persistChannel({ ...channel, config: draft, subtitle });
            ui.toast(`${label} · ${t("notif.configSavedToast")}`, "ok");
          },
        },
      ],
    });
  };

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("notif.channels")}</h3>
      </div>
      {CHANNELS.map((row) => {
        const channel = channelMap.get(row.kind) ?? defaultChannel(row);
        const label = channelLabel(channel, t);
        return (
          <div className="ch" key={row.kind}>
            <span className="ch-ic">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                {CHANNEL_ICON[row.kind]}
              </svg>
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="ch-n">{label}</div>
              <div className="ch-s">{renderSubtitle(channel.subtitle, t)}</div>
            </div>
            <button className="ch-set" onClick={() => openConfig(channel)} aria-label={`${label} ${t("notif.channelConfig")}`} title={t("notif.channelConfig")}>
              <GearIcon />
            </button>
            <Switch
              checked={channel.isEnabled}
              onChange={(isEnabled) => void persistChannel({ ...channel, isEnabled })}
              aria-label={label}
            />
          </div>
        );
      })}
    </div>
  );
}
