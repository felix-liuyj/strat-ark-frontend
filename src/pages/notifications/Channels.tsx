import { useEffect, useMemo, useRef, useState } from "react";
import {
  createNotificationChannel,
  listNotificationChannels,
  sendNotificationChannelTest,
  updateNotificationChannel,
} from "@/api/notifications";
import { useAuth } from "@/auth/auth";
import { Switch } from "@/components/Switch";
import { useT } from "@/i18n/i18n";
import { CHANNEL_ICON } from "@/pages/notifications/channel-icons";
import { CHANNELS, type ChannelRow } from "@/pages/notifications/data";
import { useUI } from "@/ui/UIProvider";
import type { ChannelKind, NotificationChannel } from "@/types/notifications";

function SettingsIcon({ size = 16 }: { size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M510.37806 337.803609c-98.010221 0-177.748287 78.842673-177.748287 175.75284 0 96.91426 79.738066 175.763073 177.748287 175.763073 9.537214 0 19.620873-0.978281 31.797194-3.088338 18.196431-3.281743 30.290887-20.538779 26.963095-38.471197-2.924609-15.732309-16.693194-27.152407-32.747845-27.152407-2.071172 0-4.15974 0.196475-6.123464 0.563842-7.937786 1.402953-14.233166 2.056845-19.807115 2.056845-61.159942 0-110.915136-49.201585-110.915136-109.671819 0-60.467163 49.679469-109.661585 110.747313-109.661585 61.116963 0 110.832248 49.194422 110.832248 109.661585 0 5.892197-0.656963 12.0832-2.088568 19.531845-3.327792 17.928325 8.769734 35.189454 26.959002 38.464033 2.006703 0.360204 4.045129 0.546446 6.070252 0.546446 16.204054 0 30.019711-11.43033 32.832779-27.116591 2.13871-11.45182 3.13848-21.435195 3.13848-31.41857 0.042979-46.873564-18.435884-90.990341-52.033074-124.223233C602.407056 356.106464 557.790906 337.803609 510.37806 337.803609z"
        fill="#5D5D5D"
      />
      <path
        d="M938.476161 432.79917c-2.185782-11.426237-11.037381-20.499893-22.563902-23.12058-41.909505-9.508561-76.781734-34.929534-98.185206-71.550593-21.334911-36.560684-26.191522-79.099523-13.68979-119.709429 3.52836-11.123338 0.007163-23.235191-8.951883-30.840402-41.860387-35.721573-89.536222-62.938448-141.695163-80.885192-3.152806-1.088798-6.437619-1.639337-9.776667-1.639337-8.256034 0-16.182564 3.431146-21.724791 9.376555-29.236881 31.04404-68.840878 48.140417-111.5107 48.140417-42.673915 0-82.305541-17.125029-111.607914-48.230468-7.877411-8.333806-20.510126-11.512195-31.580253-7.726985-52.483328 18.171871-100.131535 45.416376-141.640927 80.988546-8.815783 7.591909-12.322653 19.620873-8.934486 30.67258 12.586666 40.645722 7.759731 83.180468-13.597693 119.78106-21.306258 36.5965-56.149834 62.006216-98.17395 71.561849-11.540847 2.709715-20.396539 11.812023-22.559808 23.166629-5.228071 27.169803-7.877411 54.346769-7.877411 80.770582 0 26.426883 2.64934 53.603849 7.873318 80.763418 2.174526 11.411911 11.023054 20.488637 22.552645 23.12058 41.913599 9.512654 76.785827 34.922371 98.19237 71.547523 21.349237 36.59343 26.177196 79.128175 13.583366 119.795387-3.363607 10.969842 0.121773 23.013133 8.973372 30.758538 41.84913 35.707246 89.494267 62.920028 141.662417 80.902588 11.466146 3.885494 23.738657 0.549515 31.454386-7.680936 29.29828-31.091112 68.925812-48.216141 111.593588-48.216141s82.302471 17.125029 111.560842 48.183396c5.556553 5.955642 13.494339 9.380648 21.782096 9.380648 3.27765 0 6.537903-0.520863 9.829879-1.599428 52.126194-17.968234 99.774401-45.184085 141.652184-80.912821 8.791224-7.577582 12.308327-19.628036 8.94165-30.758538-12.597923-40.678468-7.745405-83.20605 13.672394-119.773897 21.324678-36.625152 56.192813-62.030775 98.19237-71.547523 11.390421-2.592035 20.23588-11.633968 22.549575-23.106254 5.223978-27.184129 7.870248-54.358025 7.870248-80.770582C946.342316 487.171522 943.697069 459.965903 938.476161 432.79917zM728.572524 789.878798c-26.02677 20.157085-54.736649 36.553521-85.487 48.818869-36.682457-32.144094-83.60207-49.779753-132.792399-49.779753-48.926316 0-95.838765 17.635659-132.767839 49.786916-30.744211-12.262278-59.45716-28.655643-85.491093-48.812729 9.894348-47.441499 1.889023-96.449679-22.763446-138.627291-24.448832-41.966811-63.427588-73.339332-110.186542-88.840374-2.381234-16.343223-3.584642-32.758078-3.584642-48.869011 0-16.043395 1.203408-32.451086 3.584642-48.851615 46.612621-15.389502 85.584214-46.758953 110.186542-88.850607 24.523533-42.024116 32.525788-91.033319 22.74912-138.620128 26.0237-20.149922 54.735625-36.543288 85.494163-48.815799 36.821627 32.201399 83.73817 49.861618 132.778072 49.861618 49.194422 0 96.109941-17.635659 132.792399-49.779753 30.751375 12.269441 59.45716 28.662807 85.48086 48.812729-9.809413 47.63388-1.835811 96.634898 22.667256 138.620128 24.445762 41.966811 63.416332 73.343425 110.182448 88.850607 2.381234 16.386202 3.584642 32.801057 3.584642 48.940642 0.143263 15.443737-1.031493 31.797194-3.499707 48.701189-46.763047 15.504112-85.73771 46.873564-110.186542 88.836281C726.84416 693.189665 718.845998 742.190683 728.572524 789.878798z"
        fill="#5D5D5D"
      />
    </svg>
  );
}

function defaultConfig(kind: ChannelKind): Record<string, unknown> {
  if (kind === "web") return { desktop: false, sound: false, retention: "30d" };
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
  if (kind === "webhook") return textConfig(config, "url") ? "notif.chConfigured" : fallback;
  if (["lark", "discord"].includes(kind)) return textConfig(config, "webhookUrl") ? "notif.chConfigured" : fallback;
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

  const [requesting, setRequesting] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const setDesktop = async (next: boolean) => {
    setPermissionError(false);
    if (!next) return setValue("desktop", false);
    setRequesting(true);
    try {
      if (window.Notification && await Notification.requestPermission() === "granted") setValue("desktop", true);
      else setPermissionError(true);
    } catch {
      setPermissionError(true);
    } finally {
      setRequesting(false);
    }
  };

  if (channel.channelKind === "web") {
    const granted = window.Notification?.permission === "granted";
    const desktop = boolConfig(config, "desktop");
    return (
      <>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("notif.cfgDesktop")}</div>
            <div className="sr-d" role="status">{t(permissionError || (desktop && !granted) ? "notif.desktopDenied" : "notif.cfgDesktopDesc")}</div>
          </div>
          <Switch aria-label={t("notif.cfgDesktop")} checked={desktop} disabled={requesting} onChange={setDesktop} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("notif.cfgSound")}</div>
            <div className="sr-d">{t("notif.cfgSoundDesc")}</div>
          </div>
          <Switch aria-label={t("notif.cfgSound")} checked={boolConfig(config, "sound")} onChange={(next) => setValue("sound", next)} />
        </div>
        <div className="fg" style={{ marginTop: 4 }}>
          <label htmlFor="inbox-retention">{t("notif.cfgRetention")}</label>
          <select id="inbox-retention" value={text("retention") || "30d"} onChange={(event) => setValue("retention", event.target.value)}>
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
          <label htmlFor="notif-inbox">{t("notif.cfgRecipient")}</label>
          <input type="email" id="notif-inbox" value={text("inbox")} readOnly />
        </div>
        <div className="fg">
          <label htmlFor="notif-frequency">{t("notif.cfgFrequency")}</label>
          <select id="notif-frequency" value={text("frequency") || "realtime"} onChange={(event) => setValue("frequency", event.target.value)}>
            <option value="realtime">{t("notif.cfgFreqRealtime")}</option>
            <option value="daily">{t("notif.cfgFreqDaily")}</option>
            <option value="weekly">{t("notif.cfgFreqWeekly")}</option>
          </select>
        </div>
        {text("frequency") !== "realtime" && (
          <div className="fg">
            <label htmlFor="notif-time">{t("notif.cfgDigestTime")}</label>
            <input type="time" id="notif-time" value={text("digestTime")} onChange={(e) => setValue("digestTime", e.target.value)} />
          </div>
        )}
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

export function ChannelsCard({ onTest }: { onTest: () => void }) {
  const { user } = useAuth();
  const ui = useUI();
  const t = useT();
  const userId = user?.id ?? "";
  const [channels, setChannels] = useState<NotificationChannel[]>([]);
  const [syncError, setSyncError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const [pending, setPending] = useState(new Set<ChannelKind>());
  const savingKinds = useRef(new Set<ChannelKind>());

  useEffect(() => {
    let canceled = false;
    setLoading(true);
    setChannels([]);
    listNotificationChannels()
      .then((remote) => {
        if (!canceled) {
          setChannels(normalizeChannels(remote));
          setSyncError(false);
        }
      })
      .catch(() => {
        if (!canceled) setSyncError(true);
      }).finally(() => { if (!canceled) setLoading(false); });
    return () => {
      canceled = true;
    };
  }, [userId, tick]);

  const channelMap = useMemo(() => new Map(channels.map((channel) => [channel.channelKind, channel])), [channels]);

  const replaceChannel = (next: NotificationChannel) => {
    setChannels((current) => current.map((channel) => (channel.channelKind === next.channelKind ? next : channel)));
  };

  const persistChannel = async (channel: NotificationChannel): Promise<boolean> => {
    if (savingKinds.current.has(channel.channelKind)) return false;
    savingKinds.current.add(channel.channelKind);
    setPending(new Set(savingKinds.current));
    try {
      const saved = channel.id
        ? await updateNotificationChannel(channel.id, {
            version: channel.version,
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
      if (saved.channelKind === "web") {
        window.dispatchEvent(new Event("stratark:navigation-changed"));
        onTest();
      }
      setSyncError(false);
      return true;
    } catch (err) {
      setSyncError(true);
      ui.toast(err instanceof Error ? err.message : t("notif.channelSaveFailed"), "danger");
      return false;
    } finally {
      savingKinds.current.delete(channel.channelKind);
      setPending(new Set(savingKinds.current));
    }
  };

  const openConfig = (channel: NotificationChannel) => {
    const initial = { ...defaultConfig(channel.channelKind), ...channel.config };
    const needsAddress = channel.channelKind === "email" && initial.inbox !== user?.email;
    if (needsAddress) {
      initial.inbox = user?.email ?? "";
      channel = { ...channel, config: initial };
    }
    let draft = initial;
    const label = channelLabel(channel, t);
    ui.modal({
      title: `${label} · ${t("notif.channelConfig")}`,
      subtitle: channel.channelKind === "web" ? undefined : t("notif.channelConfigSubtitle"),
      tone: "brand",
      icon: <SettingsIcon size={22} />,
      content: <ChannelConfig channel={channel} onDraftChange={(next) => { draft = next; }} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("notif.sendTest"),
          onClick: async () => {
            if (needsAddress || !channel.id || !channel.version || JSON.stringify(draft) !== JSON.stringify(initial)) {
              ui.toast(t("notif.saveBeforeTest"), "warn");
              return false;
            }
            try {
              const result = await sendNotificationChannelTest(channel.id, channel.version);
              ui.toast(result.message, result.ok ? "ok" : "danger");
              if (result.ok && channel.channelKind === "web") onTest();
            } catch {
              ui.toast(t("notif.channelTestFailed"), "danger");
            }
            return false;
          },
        },
        {
          label: t("notif.saveChannel"),
          primary: true,
          onClick: async () => {
            const subtitle = deriveSubtitle(channel.channelKind, draft, channel.subtitle);
            const saved = await persistChannel({ ...channel, config: draft, subtitle });
            if (saved) ui.toast(`${label} · ${t("notif.configSavedToast")}`, "ok");
            return saved;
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
      {syncError && (
        <div className="tiny neg" role="status" style={{ padding: "0 20px 12px" }}>
          {t("notif.channelsUnavailable")} <button className="btn btn-sm" onClick={() => setTick((v) => v + 1)}>{t("risk.retry")}</button>
        </div>
      )}
      {loading && <div className="muted">{t("common.loading")}</div>}
      {!loading && CHANNELS.map((row) => {
        const offline = row.kind === "sms" || row.kind === "apppush";
        const disabled = offline || syncError || pending.has(row.kind);
        const channel = channelMap.get(row.kind) ?? defaultChannel(row);
        const label = channelLabel(channel, t);
        return (
          <div className="ch" aria-busy={pending.has(row.kind)} key={row.kind}>
            <span className="ch-ic">{CHANNEL_ICON[row.kind]}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="ch-n">{label}</div>
              <div className="ch-s">{offline ? t("notif.noGateway") : pending.has(row.kind) ? t("common.loading") : renderSubtitle(channel.subtitle, t)}</div>
            </div>
            <button disabled={disabled} className="ch-set" onClick={() => openConfig(channel)} aria-label={`${label} ${t("notif.channelConfig")}`} title={t("notif.channelConfig")}>
              <SettingsIcon />
            </button>
            <Switch
              disabled={disabled && !(offline && channel.isEnabled && !syncError && !pending.has(row.kind))}
              checked={channel.isEnabled}
              onChange={(isEnabled) => {
                if (isEnabled && !channel.id && row.kind !== "web") openConfig({ ...channel, isEnabled });
                else void persistChannel({ ...channel, isEnabled });
              }}
              aria-label={label}
            />
          </div>
        );
      })}
    </div>
  );
}
