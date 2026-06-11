export interface NavigationCounts {
  bots: number;
  notifications: number;
  signals: number;
}

export type NavigationBadgeKey = keyof NavigationCounts;
