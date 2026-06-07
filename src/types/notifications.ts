export type ChannelKind = "web" | "email" | "telegram" | "lark" | "slack" | "discord" | "webhook" | "sms" | "apppush";

export interface NotificationChannel {
  channelKind: ChannelKind;
  config: Record<string, unknown>;
  displayName: string;
  id?: number;
  isEnabled: boolean;
  subtitle: string;
}

export interface NotificationChannelCreatePayload {
  channelKind: ChannelKind;
  config: Record<string, unknown>;
  displayName: string;
  isEnabled: boolean;
  subtitle: string;
}

export interface NotificationChannelUpdatePayload {
  config?: Record<string, unknown>;
  displayName?: string;
  isEnabled?: boolean;
  subtitle?: string;
}

export interface NotificationTestResult {
  channelKind: ChannelKind;
  latencyMs: number;
  message: string;
  ok: boolean;
}
