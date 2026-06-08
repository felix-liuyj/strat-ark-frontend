import { useMemo, useRef, useState, type ReactNode } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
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

/** 渠道列图标（内嵌 SVG，按 kind 渲染），用于矩阵列头。 */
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
function NotifCard({ item, onRead }: { item: NotificationItem; onRead: (item: NotificationItem) => void }) {
  const ic = NOTIF_ICONS[item.notifType];
  const t = useT();
  const unread = !item.isRead;
  return (
    <div
      className={`nt ${unread ? "unread" : ""}`.trim()}
      role={unread ? "button" : undefined}
      style={unread ? { cursor: "pointer" } : undefined}
      onClick={unread ? () => onRead(item) : undefined}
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

/** 通知流（左栏）：类型筛选 + 仅未读切换，接 query 参数；点击未读标记已读。 */
function NotifFeed({ unreadOnly, setUnreadOnly }: { unreadOnly: boolean; setUnreadOnly: (next: boolean) => void }) {
  const ui = useUI();
  const t = useT();
  const [notifType, setNotifType] = useState<NotificationType | null>(null);
  const state = useApi<NotificationList>(() => listNotifications(notifType ?? undefined, unreadOnly), [notifType, unreadOnly]);

  const markOne = async (item: NotificationItem) => {
    try {
      await markNotificationRead(item.id);
      state.refetch();
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    }
  };

  const items = state.data?.items ?? [];

  return (
    <div data-rise data-order={1}>
      <div className="toolbar">
        <div className="chips">
          {NOTIF_TYPE_FILTERS.map((f) => (
            <span
              key={f.label}
              className={`chip ${notifType === f.value ? "on" : ""}`}
              role="button"
              onClick={() => setNotifType(f.value)}
            >
              {t(f.label)}
            </span>
          ))}
          <span
            className={`chip ${unreadOnly ? "on" : ""}`}
            role="button"
            aria-pressed={unreadOnly}
            onClick={() => setUnreadOnly(!unreadOnly)}
          >
            {t("notif.filterUnread")}
          </span>
        </div>
      </div>
      <div>
        {state.loading && <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.loading")}</div>}
        {state.error && !state.loading && <div className="tiny neg" style={{ padding: "12px 0" }}>{state.error}</div>}
        {!state.loading && !state.error && items.length === 0 && (
          <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.empty")}</div>
        )}
        {!state.loading &&
          !state.error &&
          items.map((it) => <NotifCard key={it.id} item={it} onRead={markOne} />)}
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
    try {
      await updateNotificationSubscriptions({ items: [{ eventKey, channelKind: kind, isEnabled: next }] });
      state.refetch();
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    }
  };

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("notif.events")}</h3>
        <span className="tiny muted">{t("notif.eventsHint")}</span>
      </div>
      {state.loading && <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.loading")}</div>}
      {state.error && !state.loading && <div className="tiny neg" style={{ padding: "12px 0" }}>{state.error}</div>}
      {!state.loading && !state.error && (
        <div className="ev-matrix">
          <div className="ev-mrow" aria-hidden="true">
            <span className="ev-name" />
            <div className="ev-cells">
              {NOTIF_MATRIX_CHANNELS.map((ch) => (
                <span className="ev-cell" key={ch.kind} title={t(ch.label)}>
                  <span className="ev-cell-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                      {CHANNEL_ICON[ch.kind]}
                    </svg>
                  </span>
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

  const [unreadOnly, setUnreadOnly] = useState(false);
  // 未读角标与「全部已读」按钮依赖总未读数，故顶栏单独取一次 NotificationList。
  const headState = useApi<NotificationList>(() => listNotifications(undefined, false), []);
  const unreadCount = headState.data?.unreadCount ?? 0;

  /** 全部标记已读：无未读则提示，否则调接口后重拉顶栏角标。 */
  const markAllRead = async () => {
    if (unreadCount === 0) {
      ui.toast(t("notif.noUnreadToast"), "ok");
      return;
    }
    const n = unreadCount;
    try {
      await markAllNotificationsRead();
      headState.refetch();
      ui.toast(`${t("notif.markedToast")} · ${n}`, "ok");
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    }
  };

  const subtitle =
    unreadCount > 0
      ? `${t("notif.subtitlePrefix")} · ${unreadCount} ${t("notif.unreadSuffix")}`
      : `${t("notif.subtitlePrefix")} · ${t("notif.allRead")}`;

  return (
    <>
      <Topbar
        title={t("notif.title")}
        subtitle={subtitle}
        right={
          <button className="btn btn-ghost btn-sm" onClick={() => void markAllRead()}>
            {t("common.markAllRead")}
          </button>
        }
      />
      <div className="content pg-notifications" ref={contentRef}>
        <div className="grid nt-layout" style={{ gridTemplateColumns: "1.55fr 1fr" }}>
          {/* feed */}
          <NotifFeed unreadOnly={unreadOnly} setUnreadOnly={setUnreadOnly} />

          {/* channels + events */}
          <div data-rise data-order={2}>
            <ChannelsCard />
            <EventMatrix />
          </div>
        </div>
      </div>
    </>
  );
}
