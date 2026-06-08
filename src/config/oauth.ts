import { appEnv } from "@/config/env";
import type { OAuthProvider } from "@/types/auth";

export interface OAuthProviderConfig {
  provider: OAuthProvider;
  label: string;
  clientId: string;
  authorizeUrl: string;
  scopes: string[];
}

const MICROSOFT_TENANT = appEnv.oauthMicrosoftTenant || "common";

function callbackUrl(): string {
  if (appEnv.oauthRedirectUri) return appEnv.oauthRedirectUri;
  const base = `${window.location.origin}${appEnv.basePath}`;
  return new URL("callback", base).toString();
}

function providerConfigs(): OAuthProviderConfig[] {
  return [
    {
      provider: "google",
      label: "Google",
      clientId: appEnv.oauthGoogleClientId,
      authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      scopes: ["openid", "email", "profile"],
    },
    {
      provider: "microsoft",
      label: "Microsoft",
      clientId: appEnv.oauthMicrosoftClientId,
      authorizeUrl: `https://login.microsoftonline.com/${MICROSOFT_TENANT}/oauth2/v2.0/authorize`,
      scopes: ["openid", "email", "profile"],
    },
  ];
}

export function getOAuthRedirectUri(): string {
  return callbackUrl();
}

export function getEnabledOAuthProviders(): OAuthProviderConfig[] {
  return providerConfigs().filter((item) => item.clientId.length > 0);
}

export function getOAuthProviderConfig(provider: OAuthProvider): OAuthProviderConfig | null {
  return getEnabledOAuthProviders().find((item) => item.provider === provider) ?? null;
}
