import { getOAuthProviderConfig, getOAuthRedirectUri, type OAuthProviderConfig } from "@/config/oauth";
import type { OAuthExchangePayload, OAuthProvider } from "@/types/auth";

const PENDING_KEY = "stratark-oauth-pending";
const PENDING_MAX_AGE_MS = 10 * 60 * 1000;

interface OAuthPendingFlow {
  linkUserId?: number;
  provider: OAuthProvider;
  state: string;
  codeVerifier: string;
  redirectUri: string;
  createdAt: number;
}

export async function startOAuthLogin(provider: OAuthProvider, linkUserId?: number): Promise<void> {
  const config = getOAuthProviderConfig(provider);
  if (!config) throw new Error("login.oauthNotConfigured");
  const codeVerifier = randomBase64Url(64);
  const state = randomBase64Url(32);
  const redirectUri = getOAuthRedirectUri();
  const challenge = await sha256Base64Url(codeVerifier);
  storePending({ provider, state, codeVerifier, redirectUri, createdAt: Date.now(), linkUserId });
  const url = new URL(buildAuthorizeUrl(config, redirectUri, state, challenge));
  if (linkUserId !== undefined) url.searchParams.set("prompt", "select_account");
  window.location.assign(url.toString());
}

export function consumeOAuthCallback(search: string): OAuthExchangePayload & { linkUserId?: number } {
  const params = new URLSearchParams(search);
  const pending = readPending();
  clearPending();
  const error = params.get("error");
  if (error) throw new Error("login.oauthCanceled");
  const code = params.get("code") || "";
  const state = params.get("state") || "";
  assertPending(pending, state, code);
  return {
    linkUserId: pending.linkUserId,
    provider: pending.provider,
    code,
    redirectUri: pending.redirectUri,
    codeVerifier: pending.codeVerifier,
  };
}

function buildAuthorizeUrl(config: OAuthProviderConfig, redirectUri: string, state: string, challenge: string): string {
  const url = new URL(config.authorizeUrl);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", config.scopes.join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

function storePending(flow: OAuthPendingFlow): void {
  // PKCE verifier 只放 sessionStorage：单标签、短生命周期，避免跨标签或长期暴露。
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(flow));
}

function readPending(): OAuthPendingFlow {
  const raw = sessionStorage.getItem(PENDING_KEY);
  if (!raw) throw new Error("login.oauthExpired");
  try {
    const flow = JSON.parse(raw) as OAuthPendingFlow;
    if (!flow?.state || !flow.codeVerifier || !Number.isFinite(flow.createdAt) ||
        flow.redirectUri !== getOAuthRedirectUri() || !getOAuthProviderConfig(flow.provider)) {
      throw new Error();
    }
    return flow;
  } catch {
    clearPending();
    throw new Error("login.oauthExpired");
  }
}

function clearPending(): void {
  sessionStorage.removeItem(PENDING_KEY);
}

function assertPending(flow: OAuthPendingFlow, state: string, code: string): void {
  if (!code) throw new Error("login.oauthMissingCode");
  if (flow.state !== state) throw new Error("login.oauthStateInvalid");
  if (Date.now() - flow.createdAt > PENDING_MAX_AGE_MS) throw new Error("login.oauthExpired");
}

function randomBase64Url(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

async function sha256Base64Url(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToBase64Url(new Uint8Array(digest));
}

function bytesToBase64Url(bytes: Uint8Array): string {
  const text = Array.from(bytes, (item) => String.fromCharCode(item)).join("");
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
