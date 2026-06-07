import type { ReactNode } from "react";

export type BadgeVariant = "run" | "dry" | "live" | "warn" | "neutral";

export interface BadgeProps {
  variant: BadgeVariant;
  children: ReactNode;
  /** 是否显示状态点。默认除 neutral 外均显示。 */
  dot?: boolean;
  height?: number;
}

/** 状态徽标，对应设计稿 .badge.badge-{variant}。 */
export function Badge({ variant, children, dot, height }: BadgeProps) {
  const showDot = dot ?? variant !== "neutral";
  return (
    <span className={`badge badge-${variant}`} style={height ? { height } : undefined}>
      {showDot && <span className="dot" />}
      {children}
    </span>
  );
}
