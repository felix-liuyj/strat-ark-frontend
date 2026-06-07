import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Switch } from "@/components/Switch";
import { ChannelsCard } from "@/pages/notifications/Channels";
import {
  NOTIFS,
  NOTIF_ICONS,
  NOTIF_FILTERS,
  FILTER_TYPES,
  EVENTS,
  type NotifItem,
  type NotifType,
  type NotifFilterKey,
} from "@/pages/notifications/data";
import "@/pages/notifications/notifications.css";

/** 按类型渲染通知图标的 svg 子图元（与设计稿 ico 映射逐一对应）。 */
function NotifIconPaths({ type }: { type: NotifType }) {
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

/** 单条通知。 */
function NotifCard({ item }: { item: NotifItem }) {
  const ic = NOTIF_ICONS[item.type];
  const t = useT();
  return (
    <div className={`nt ${item.unread ? "unread" : ""}`.trim()}>
      <span className="nt-ic" style={{ background: ic.bg, color: ic.color }}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <NotifIconPaths type={item.type} />
        </svg>
      </span>
      <div style={{ flex: 1 }}>
        <div className="nt-t">{t(item.title)}</div>
        <div className="nt-d">{t(item.desc)}</div>
      </div>
      <span className="nt-time">{t(item.time)}</span>
    </div>
  );
}

export function NotificationsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const [items, setItems] = useState<NotifItem[]>(NOTIFS);
  const [filter, setFilter] = useState<NotifFilterKey>("notif.filterAll");

  const unreadCount = items.filter((it) => it.unread).length;

  const feed = useMemo(() => {
    return items.filter((it) => {
      if (filter === "notif.filterAll") return true;
      if (filter === "notif.filterUnread") return it.unread;
      return FILTER_TYPES[filter].includes(it.type);
    });
  }, [items, filter]);

  /** 全部标记已读：无未读则提示，否则清空未读并提示数量。 */
  const markAllRead = () => {
    if (unreadCount === 0) {
      ui.toast(t("notif.noUnreadToast"), "ok");
      return;
    }
    const n = unreadCount;
    setItems((prev) => prev.map((it) => ({ ...it, unread: false })));
    ui.toast(`${t("notif.markedToast")} · ${n}`, "ok");
  };

  const subtitle =
    unreadCount > 0
      ? `${t("notif.subtitlePrefix")} · ${unreadCount} ${t("notif.unreadSuffix")}`
      : `${t("notif.subtitlePrefix")} · ${t("notif.allRead")}`;

  /** chip 显示文案：未读项附带实时计数。 */
  const chipLabel = (f: NotifFilterKey) => (f === "notif.filterUnread" ? `${t("notif.filterUnread")} ${unreadCount}` : t(f));

  return (
    <>
      <Topbar
        title={t("notif.title")}
        subtitle={subtitle}
        right={
          <button className="btn btn-ghost btn-sm" onClick={markAllRead}>
            {t("common.markAllRead")}
          </button>
        }
      />
      <div className="content pg-notifications" ref={contentRef}>
        <div className="grid nt-layout" style={{ gridTemplateColumns: "1.55fr 1fr" }}>
          {/* feed */}
          <div data-rise data-order={1}>
            <div className="toolbar">
              <div className="chips">
                {NOTIF_FILTERS.map((f) => (
                  <span
                    key={f}
                    className={`chip ${filter === f ? "on" : ""}`}
                    role="button"
                    onClick={() => setFilter(f)}
                  >
                    {chipLabel(f)}
                  </span>
                ))}
              </div>
            </div>
            <div>
              {feed.map((it, i) => (
                <NotifCard key={`${it.title}-${i}`} item={it} />
              ))}
            </div>
          </div>

          {/* channels + events */}
          <div data-rise data-order={2}>
            <ChannelsCard />
            <div className="panel card">
              <div className="card-head">
                <h3>{t("notif.events")}</h3>
              </div>
              {EVENTS.map((ev) => (
                <div className="set-row" style={{ padding: "12px 0" }} key={ev.name}>
                  <div className="sr-main">
                    <div className="sr-t">{t(ev.name)}</div>
                  </div>
                  <Switch defaultOn={ev.on} aria-label={t(ev.name)} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
