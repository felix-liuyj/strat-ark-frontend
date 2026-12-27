import { useEffect, useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi, type AsyncState } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import {
  getNotificationSubscriptions,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationSubscriptions,
} from "@/api/notifications";
import { ChannelsCard } from "@/pages/notifications/Channels";
import { CHANNEL_ICON } from "@/pages/notifications/channel-icons";
import {
  NOTIF_ICONS,
  NOTIF_TYPE_FILTERS,
  NOTIF_EVENTS,
  NOTIF_MATRIX_CHANNELS,
} from "@/pages/notifications/data";
import type {
  ChannelKind,
  NotificationItem,
  NotificationList,
  NotificationSubscription,
  NotificationType,
} from "@/types/notifications";
import "@/pages/notifications/notifications.css";

/** 按类型渲染通知图标的 svg 子图元（与设计稿 ico 映射逐一对应）。 */
function NotifIconPaths({ type }: { type: NotificationType }) {
  switch (type) {
    case "trade":
      return <path d="M3 17l5-6 4 4 7-9" />;
    case "risk":
    case "alert":
      return <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />;
    case "bot":
      return (
        <>
          <rect x="4" y="8" width="16" height="12" rx="2" />
          <path d="M9 8V5a3 3 0 0 1 6 0v3" />
        </>
      );
    case "ai":
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </>
      );
  }
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
      <path d="M5 12l4 4 10-11" />
    </svg>
  );
}

/** ISO 时间 → HH:MM；解析失败回退原串。 */
function notifTime(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** 单条通知。未读时点击整卡标记已读。 */
function NotifCard({ item, onRead, disabled }: { disabled: boolean; item: NotificationItem; onRead: (item: NotificationItem) => void }) {
  const ic = NOTIF_ICONS[item.notifType];
  const t = useT();
  const unread = !item.isRead;
  return (
    <div
      className={`nt ${unread ? "unread" : ""}`.trim()}
      role={unread ? "button" : undefined}
      style={unread ? { cursor: "pointer" } : undefined}
      tabIndex={unread ? 0 : undefined}
      aria-disabled={unread && disabled}
      onKeyDown={(event) => {
        if (unread && !disabled && ["Enter", " "].includes(event.key)) {
          event.preventDefault();
          onRead(item);
        }
      }}
      onClick={unread && !disabled ? () => onRead(item) : undefined}
      title={unread ? t("notif.markReadHint") : undefined}
    >
      <span className="nt-ic" style={{ background: ic.bg, color: ic.color }}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <NotifIconPaths type={item.notifType} />
        </svg>
      </span>
      <div style={{ flex: 1 }}>
        <div className="nt-t">{item.title}</div>
        {item.description && <div className="nt-d">{item.description}</div>}
      </div>
      <span className="nt-time">{notifTime(item.createdAt)}</span>
    </div>
  );
}

/** 角标与筛选共用同一份通知快照。 */
function NotifFeed({ state, markOne, disabled }: {
  state: AsyncState<NotificationList>;
  markOne: (item: NotificationItem) => void;
  disabled: boolean;
}) {
  const t = useT();
  const [notifType, setNotifType] = useState<NotificationType | null>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const items = (state.data?.items ?? []).filter((item) =>
    (!notifType || item.notifType === notifType) && (!unreadOnly || !item.isRead));

  return (
    <div data-rise data-order={1}>
      <div className="toolbar">
        <div className="chips">
          {NOTIF_TYPE_FILTERS.map((f) => (
            <button
              key={f.label}
              className={`chip ${notifType === f.value ? "on" : ""}`}
              aria-pressed={notifType === f.value}
              onClick={() => setNotifType(f.value)}
            >
              {t(f.label)}
            </button>
          ))}
          <button
            className={`chip ${unreadOnly ? "on" : ""}`}
            aria-pressed={unreadOnly}
            onClick={() => setUnreadOnly(!unreadOnly)}
          >
            {t("notif.filterUnread")}
          </button>
        </div>
      </div>
      <div>
        {state.loading && !state.data && <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.loading")}</div>}
        {state.error && !state.loading && <div className="tiny neg" style={{ padding: "12px 0" }}>{state.error} <button className="btn btn-sm" onClick={state.refetch}>{t("risk.retry")}</button></div>}
        {!state.loading && !state.error && items.length === 0 && (
          <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.empty")}</div>
        )}
        {!state.error &&
          items.map((it) => <NotifCard key={it.id} item={it} onRead={markOne} disabled={disabled} />)}
      </div>
    </div>
  );
}

type CellKey = `${string}::${ChannelKind}`;
const cellKey = (eventKey: string, kind: ChannelKind): CellKey => `${eventKey}::${kind}`;

/** 事件订阅矩阵（右栏）：事件 × 渠道开关，单格切换即批量保存并重拉。 */
function EventMatrix() {
  const ui = useUI();
  const t = useT();
  const [saving, setSaving] = useState<string | null>(null);
  const state = useApi<NotificationSubscription[]>(() => getNotificationSubscriptions(), []);

  // 后端订阅记录为「覆盖项」：命中则用其 isEnabled，否则回退事件默认渠道集合。
  const overrides = useMemo(() => {
    const map = new Map<CellKey, boolean>();
    (state.data ?? []).forEach((sub) => map.set(cellKey(sub.eventKey, sub.channelKind), sub.isEnabled));
    return map;
  }, [state.data]);

  const isOn = (eventKey: string, kind: ChannelKind, defaults: ChannelKind[]): boolean => {
    const key = cellKey(eventKey, kind);
    if (overrides.has(key)) return overrides.get(key)!;
    return defaults.includes(kind);
  };

  /** 切换单格：批量保存该格后重拉矩阵（未读 / 订阅状态以后端为准）。 */
  const toggleCell = async (eventKey: string, kind: ChannelKind, next: boolean) => {
    if (saving) return;
    setSaving(cellKey(eventKey, kind));
    try {
      await updateNotificationSubscriptions({ items: [{ eventKey, channelKind: kind, isEnabled: next }] });
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : t("notif.channelSaveFailed"), "danger");
    } finally {
      setSaving(null);
      state.refetch();
    }
  };

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("notif.events")}</h3>
        <span className="tiny muted">{t("notif.eventsHint")}</span>
      </div>
      {state.loading && !state.data && <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.loading")}</div>}
      {state.error && !state.loading && <div className="tiny neg" style={{ padding: "12px 0" }}>{state.error} <button className="btn btn-sm" onClick={state.refetch}>{t("risk.retry")}</button></div>}
      {state.data && !state.error && (
        <div className="ev-matrix" aria-busy={state.loading || !!saving}>
          <div className="ev-mrow" aria-hidden="true">
            <span className="ev-name" />
            <div className="ev-cells">
              {NOTIF_MATRIX_CHANNELS.map((ch) => (
                <span className="ev-cell" key={ch.kind} title={t(ch.label)}>
                  <span className="ev-cell-ic">{CHANNEL_ICON[ch.kind]}</span>
                </span>
              ))}
            </div>
          </div>
          {NOTIF_EVENTS.map((ev) => (
            <div className="ev-mrow" key={ev.eventKey}>
              <span className="ev-name">{t(ev.label)}</span>
              <div className="ev-cells">
                {NOTIF_MATRIX_CHANNELS.map((ch) => {
                  const on = isOn(ev.eventKey, ch.kind, ev.channels);
                  return (
                    <span className="ev-cell" key={ch.kind}>
                      <button
                        type="button"
                        className={`ev-dotbtn ${on ? "on" : ""}`.trim()}
                        role="switch"
                        disabled={!!saving || state.loading || ch.kind === "sms" || ch.kind === "apppush"}
                        aria-busy={saving === cellKey(ev.eventKey, ch.kind)}
                        aria-checked={on}
                        aria-label={`${t(ev.label)} · ${t(ch.label)}`}
                        title={`${t(ev.label)} · ${t(ch.label)}`}
                        onClick={() => void toggleCell(ev.eventKey, ch.kind, !on)}
                      >
                        {on && <CheckIcon />}
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NotificationsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const feed = useApi<NotificationList>(() => listNotifications(), []);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    window.addEventListener("stratark:inbox-arrived", feed.refetch);
    return () => window.removeEventListener("stratark:inbox-arrived", feed.refetch);
  }, [feed.refetch]);
  const unread = feed.data?.unreadCount ?? 0;
  const disabled = pending || feed.loading || !!feed.error;

  const markRead = async (item?: NotificationItem) => {
    if (disabled || unread === 0) return;
    setPending(true);
    try {
      if (item) await markNotificationRead(item.id);
      else {
        const updated = await markAllNotificationsRead();
        ui.toast(updated ? `${t("notif.markedToast")} · ${updated}` : t("notif.noUnreadToast"), "ok");
      }
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : t("risk.retry"), "danger");
    } finally {
      setPending(false);
      feed.refetch();
    }
  };

  const count = unread > 0 ? `${unread} ${t("notif.unreadSuffix")}` : t("notif.allRead");
  const subtitle = !feed.data || feed.error ? t("notif.subtitlePrefix") : `${t("notif.subtitlePrefix")} · ${count}`;

  return (
    <>
      <Topbar
        title={t("notif.title")}
        subtitle={subtitle}
        right={
          <button className="btn btn-ghost btn-sm" disabled={disabled || !unread} aria-busy={pending} onClick={() => void markRead()}>
            {t(pending ? "common.loading" : "common.markAllRead")}
          </button>
        }
      />
      <div className="content pg-notifications" ref={contentRef}>
        <div className="grid nt-layout">
          {/* feed */}
          <NotifFeed state={feed} markOne={markRead} disabled={disabled} />

          {/* channels + events */}
          <div data-rise data-order={2}>
            <ChannelsCard onTest={feed.refetch} />
            <EventMatrix />
          </div>
        </div>
      </div>
    </>
  );
}
