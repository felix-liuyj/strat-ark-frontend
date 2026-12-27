export interface NavigationCounts {
  latestUnreadId?: number;
  desktopAlerts?: boolean;
  soundAlerts?: boolean;
  bots: number;
  notifications: number;
  signals: number;
}

export type NavigationBadgeKey = "bots" | "signals" | "notifications";
