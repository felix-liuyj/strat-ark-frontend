/** 用户中心域契约类型，对齐 responses/user_center.py 与 forms/user_center.py。 */

export type ApiKeyPermission = "read" | "read_write";
export type OAuthProvider = "google" | "microsoft" | "github" | "apple";

export interface ApiKey {
  id: number;
  name: string;
  keyPrefix: string;
  permission: ApiKeyPermission;
  active: boolean;
  revoked: boolean;
  lastUsedAt: string | null;
  expiresAt: string | null;
}

export interface ApiKeyCreated {
  id: number;
  name: string;
  permission: ApiKeyPermission;
  plaintextKey: string;
  keyPrefix: string;
  expiresAt: string | null;
}

export interface OAuthBinding {
  provider: OAuthProvider;
  bound: boolean;
  accountLabel: string | null;
  linkedAt: string | null;
}

export interface UserSession {
  id: number;
  device: string;
  deviceKind: string;
  location: string;
  current: boolean;
  active: boolean;
  lastActiveAt: string | null;
}

export interface TwoFactor {
  totpEnabled: boolean;
  requireForLiveActions: boolean;
  pendingSetup: boolean;
}

/** POST /user/two-factor/setup 返回：secret 仅本次返回，供录入 Authenticator。 */
export interface TwoFactorSetup {
  secret: string;
  otpauthUri: string;
}

export interface ApiKeyCreatePayload {
  name: string;
  permission: ApiKeyPermission;
  expiryDays?: number | null;
}

export type OAuthBindPayload = import("@/types/auth").OAuthExchangePayload & { userId: number };

export interface TwoFactorUpdatePayload {
  totpEnabled: boolean;
  requireForLiveActions: boolean;
  /** 开启 / 关闭 TOTP 时必填，调整 requireForLiveActions 可省略。 */
  totpCode?: string;
}
