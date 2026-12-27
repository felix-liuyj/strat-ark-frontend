/** 通知域契约类型，对齐 responses/notification.py 与 forms/notification.py。 */

export type ChannelKind = "web" | "email" | "telegram" | "lark" | "slack" | "discord" | "webhook" | "sms" | "apppush";
export type NotificationType = "trade" | "risk" | "alert" | "bot" | "ai";

export interface NotificationItem {
  id: number;
  notifType: NotificationType;
  title: string;
  description: string;
  isRead: boolean;
  resource: string | null;
  resourceId: string | null;
  createdAt: string;
}

export interface NotificationList {
  unreadCount: number;
  items: NotificationItem[];
}

export interface NotificationChannel {
  /** 后端响应恒返回 int；本地新建草稿未持久化时为空，Channels.tsx 据其有无分流 create / update，持久化后由后端回填。 */
  id?: number;
  version?: string;
  channelKind: ChannelKind;
  displayName: string;
  subtitle: string;
  isEnabled: boolean;
  config: Record<string, unknown>;
}

export interface NotificationSubscription {
  eventKey: string;
  channelKind: ChannelKind;
  isEnabled: boolean;
}

export interface NotificationTestResult {
  ok: boolean;
  channelKind: ChannelKind;
  message: string;
  latencyMs: number;
}

export interface NotificationCreatePayload {
  notifType: NotificationType;
  title: string;
  description?: string;
  resource?: string | null;
  resourceId?: string | null;
}

export interface NotificationChannelCreatePayload {
  channelKind: ChannelKind;
  displayName?: string;
  subtitle?: string;
  isEnabled?: boolean;
  config?: Record<string, unknown>;
}

export interface NotificationChannelUpdatePayload {
  version?: string;
  displayName?: string | null;
  subtitle?: string | null;
  isEnabled?: boolean | null;
  config?: Record<string, unknown> | null;
}

export interface NotificationSubscriptionUpdatePayload {
  items: NotificationSubscription[];
}
