import { sessionScope } from "@/auth/session";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { accountTagline, useAuth } from "@/auth/auth";
import { startOAuthLogin } from "@/auth/oauth";
import { getEnabledOAuthProviders } from "@/config/oauth";
import { useSubscription } from "@/subscription/useSubscription";
import { resolveStripeHostedUrl } from "@/subscription/stripe-url";
import {
  createApiKey,
  getTwoFactor,
  setupTwoFactor,
  listApiKeys,
  listOAuthBindings,
  listSessions,
  logoutAllSessions,
  logoutSession,
  revokeApiKey,
  unbindOAuth,
  updateTwoFactor,
} from "@/api/user";
import { updateProfile } from "@/api/auth";
import { uploadFileToOss, validateFileForDirectory } from "@/api/oss";
import { downloadInvoice, getSubscription, getUsage, listInvoices, listPlans } from "@/api/subscription";
import type {
  ApiKey,
  ApiKeyCreatePayload,
  ApiKeyPermission,
  OAuthBinding,
  OAuthProvider,
  TwoFactor,
  TwoFactorSetup,
  UserSession,
} from "@/types/user";
import type { CurrentSubscription, Invoice, Plan, UsageBar } from "@/types/subscription";
import { Avatar } from "@/components/Avatar";
import { Badge } from "@/components/Badge";
import { Meter } from "@/components/Meter";
import { Switch } from "@/components/Switch";
import { Ptabs } from "@/components/Ptabs";
import type { PtabItem } from "@/components/Ptabs";
import { PROVIDER_ICONS, PROVIDER_LABELS, PROVIDER_ORDER, SessionIcon } from "@/pages/user/data";
import "@/pages/user/user.css";

type Translate = (key: string) => string;

const CheckIcon = () => (
  <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/** ISO 时间转紧凑展示（YYYY-MM-DD HH:mm）；空值返回回退文案。 */
function formatWhen(value: string | null, fallback: string): string {
  if (!value) return fallback;
  const compact = value.slice(0, 16).replace("T", " ");
  return compact || value;
}

/** 金额格式化（订阅 / 账单复用），保留两位小数并带货币符号。 */
function formatAmount(amount: number, currency: string): string {
  const sign = currency === "USD" || currency === "usd" ? "$" : `${currency} `;
  return `${sign}${amount.toFixed(2)}`;
}

/** base64 发票 PDF 转 Blob 触发浏览器下载（无 Stripe 托管链接时的回退）。 */
function downloadBase64(filename: string, contentType: string, base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: contentType || "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "invoice.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

const fail = (ui: ReturnType<typeof useUI>, err: unknown) =>
  ui.toast(err instanceof Error ? err.message : String(err), "danger");

/* ============================ Profile ============================ */

/** 头像允许的文件选择器 accept（与 OSS avatars 目录白名单一致）。 */
const AVATAR_ACCEPT = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

function ProfilePanel() {
  const ui = useUI();
  const t = useT();
  const { user, refreshProfile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [displayName, setDisplayName] = useState(user?.name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [uploadNotice, setUploadNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const scope = sessionScope();
  const mounted = useRef(false);
  const current = () => mounted.current && sessionScope() === scope;
  const busy = uploading || saving;
  const dirty = displayName !== user?.name || avatarUrl !== (user?.avatarUrl ?? "");
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (!dirty && !busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy, dirty]);
  if (!user) return null;

  const onPickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || busy || !current()) return;
    const invalid = validateFileForDirectory(file, "avatars");
    if (invalid) {
      setUploadNotice(invalid === "extension" ? "user.avatarTypeNotAllowed" : "user.avatarTooLarge");
      return;
    }
    setUploadNotice("");
    setUploading(true);
    try {
      const publicUrl = await uploadFileToOss(file, "avatars");
      if (!current()) return;
      setAvatarUrl(publicUrl);
      setUploadNotice("user.avatarUploaded");
    } catch {
      if (current()) setUploadNotice("user.avatarFailed");
    } finally {
      if (current()) setUploading(false);
    }
  };

  const save = async () => {
    if (!current() || busy || !dirty) return;
    if (!displayName.trim()) {
      ui.toast(t("user.displayNameRequired"), "warn");
      return;
    }
    setSaving(true);
    let confirmed = false;
    try {
      const changes = avatarUrl === (user.avatarUrl ?? "") ? {} : { avatarUrl: avatarUrl.trim() || null };
      const saved = await updateProfile({ displayName: displayName.trim(), ...changes });
      if (sessionScope() !== scope) return;
      confirmed = true;
      await refreshProfile();
      if (!current()) return;
      setUploadNotice("");
      setDisplayName(saved.displayName);
      setAvatarUrl(saved.avatarUrl ?? "");
      ui.toast(t("user.profileSaved"), "ok");
    } catch {
      if (current()) ui.toast(t(confirmed ? "user.profileReload" : "user.profileFailed"), "warn");
    } finally {
      if (current()) setSaving(false);
    }
  };

  const reset = () => {
    setUploadNotice("");
    setDisplayName(user.name);
    setAvatarUrl(user.avatarUrl ?? "");
  };

  return (
    <div className="panel card" key={user.id}>
      <div className="card-head">
        <h3>{t("user.basicInfo")}</h3>
      </div>

      {/* 头像：OSS 直传（presign → PUT → confirm），保存后 publicUrl 入库 */}
      <div className="uc-avatar-row">
        <Avatar url={avatarUrl.trim() || null} letter={user.letter} className="uc-av uc-av-edit" />
        <div className="uc-avatar-actions">
          <input ref={fileRef} type="file" accept={AVATAR_ACCEPT} style={{ display: "none" }} onChange={onPickFile} />
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()} disabled={busy}>
              {t(uploading ? "user.avatarUploading" : "user.uploadAvatar")}
            </button>
            {avatarUrl.trim() && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setAvatarUrl(""); setUploadNotice(""); }} disabled={busy}>
                {t("user.removeAvatar")}
              </button>
            )}
          </div>
          <span className="tiny" role="status">{t(uploadNotice || "user.avatarHint")}</span>
        </div>
      </div>

      <div className="form-grid uc-profile-grid">
        <div className="fg">
          <label htmlFor="uc-display-name">{t("user.displayName")}</label>
          <input
            id="uc-display-name"
            maxLength={100}
            disabled={saving}
            value={displayName}
            placeholder={t("user.displayNamePlaceholder")}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div className="fg">
          <label htmlFor="uc-email">{t("user.email")}</label>
          <input id="uc-email" value={user.email} disabled />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button className="btn btn-primary btn-sm" onClick={save} disabled={busy || !dirty} aria-busy={saving}>
          {t(saving ? "user.saving" : "common.save")}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={reset} disabled={busy || !dirty}>
          {t("common.cancel")}
        </button>
      </div>
    </div>
  );
}

/* ============================ 两步验证 ============================ */

function TwoFactorCard() {
  const ui = useUI();
  const t = useT();
  const { data, loading, error, refetch } = useApi<TwoFactor>(() => getTwoFactor(), []);
  // mode：idle 仅展示；enabling 绑定中（含 setup 数据）；disabling 待输入验证码关闭。
  const [mode, setMode] = useState<"idle" | "enabling" | "disabling" | "relaxing">("idle");
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setMode("idle");
    setSetup(null);
    setCode("");
  };

  const applyRequireForLive = (on: boolean) => {
    if (!data || busy || mode !== "idle") return;
    if (!on && data.totpEnabled) {
      setMode("relaxing");
      return;
    }
    setBusy(true);
    updateTwoFactor({ totpEnabled: data.totpEnabled, requireForLiveActions: on })
      .then(() => {
        ui.toast(t("user.twoFactorUpdated"), "ok");
        refetch();
      })
      .catch((err) => fail(ui, err))
      .finally(() => setBusy(false));
  };

  // 切换 TOTP 开关：开启先取绑定信息展开录入区，关闭展开验证码确认区。
  const onToggleTotp = (on: boolean) => {
    if (!data || busy) return;
    if (on) {
      setBusy(true);
      setupTwoFactor()
        .then((info) => {
          setSetup(info);
          setMode("enabling");
        })
        .catch((err) => fail(ui, err))
        .finally(() => setBusy(false));
    } else {
      setMode("disabling");
    }
  };

  // 提交验证码：enabling 确认开启，disabling 确认关闭。
  const submitCode = () => {
    if (!data || busy) return;
    setBusy(true);
    updateTwoFactor({
      totpEnabled: mode !== "disabling",
      requireForLiveActions: mode === "relaxing" ? false : data.requireForLiveActions,
      totpCode: code.trim(),
    })
      .then(() => {
        ui.toast(t("user.twoFactorUpdated"), "ok");
        reset();
        refetch();
      })
      .catch((err) => fail(ui, err))
      .finally(() => setBusy(false));
  };

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("user.twoFactorSection")} · 2FA</h3>
      </div>
      {loading && <div className="tiny muted">{t("common.loading")}</div>}
      {error && !loading && <div className="tiny neg">{error}</div>}
      {data && !loading && (
        <>
          <div className="set-row">
            <div className="sr-main">
              <div className="sr-t">{t("user.totp")}</div>
              <div className="sr-d">{t("user.totpDesc")}</div>
            </div>
            <Switch
              aria-label={t("user.totp")}
              checked={data.totpEnabled}
              disabled={busy || mode !== "idle"}
              onChange={onToggleTotp}
            />
          </div>

          {mode === "enabling" && setup && (
            <div className="set-row" style={{ display: "block" }}>
              <div className="sr-d" style={{ marginBottom: 8 }}>{t("user.totpSetupHint")}</div>
              <div className="tiny muted" style={{ marginBottom: 4 }}>{t("user.totpSecret")}</div>
              <code style={{ display: "block", wordBreak: "break-all", marginBottom: 10 }}>{setup.secret}</code>
              <div className="inp" style={{ marginBottom: 10 }}>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder={t("user.totpCodePlaceholder")}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn" disabled={busy || code.trim().length < 6} onClick={submitCode}>
                  {t("user.totpConfirmEnable")}
                </button>
                <button className="btn ghost" disabled={busy} onClick={reset}>
                  {t("common.cancel")}
                </button>
              </div>
            </div>
          )}

          {(mode === "disabling" || mode === "relaxing") && (
            <div className="set-row" style={{ display: "block" }}>
              <div className="sr-d" style={{ marginBottom: 8 }}>{t(mode === "relaxing" ? "bots.disableHint" : "user.totpDisableHint")}</div>
              <div className="inp" style={{ marginBottom: 10 }}>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder={t("user.totpCodePlaceholder")}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn danger" disabled={busy || code.trim().length < 6} onClick={submitCode}>
                  {t("user.totpConfirmDisable")}
                </button>
                <button className="btn ghost" disabled={busy} onClick={reset}>
                  {t("common.cancel")}
                </button>
              </div>
            </div>
          )}

          <div className="set-row">
            <div className="sr-main">
              <div className="sr-t">{t("user.require2fa")}</div>
              <div className="sr-d">{t("user.require2faDesc")}</div>
            </div>
            <Switch
              aria-label={t("user.require2fa")}
              checked={data.requireForLiveActions}
              disabled={busy || mode !== "idle"}
              onChange={applyRequireForLive}
            />
          </div>
        </>
      )}
    </div>
  );
}

/* ============================ 第三方账号绑定 ============================ */

function OAuthRow({ binding, last, onChanged }: { binding: OAuthBinding; last: boolean; onChanged: () => void }) {
  const ui = useUI();
  const t = useT();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const password = useRef<HTMLInputElement>(null);
  const provider = binding.provider as OAuthProvider;
  const label = PROVIDER_LABELS[provider] ?? provider;

  const doBind = () => {
    if (!user || (provider !== "google" && provider !== "microsoft")) return;
    setBusy(true);
    void startOAuthLogin(provider, Number(user.id)).catch(() => {
      setBusy(false);
      ui.toast(t("login.oauthFailed"), "danger");
    });
  };

  const onToggle = () => {
    if (binding.bound) {
      ui.confirm({
        title: `${t("user.unlink")} ${label} ${t("user.accountQ")}`,
        body: <>
          <p>{t("user.unlinkBodyPre")} {label} {t("user.unlinkBodySuf")}</p>
          {last && <label className="fg">{t("user.unlinkPassword")}
            <input type="password" ref={password} autoComplete="current-password" />
          </label>}
        </>,
        okText: t("user.unlink"),
        danger: true,
        onConfirm: () => {
          setBusy(true);
          unbindOAuth(provider, password.current?.value ?? "")
            .then(() => {
              ui.toast(`${label} ${t("user.unlinkedToast")}`);
              onChanged();
            })
            .catch((err) => fail(ui, err))
            .finally(() => setBusy(false));
        },
      });
    } else {
      ui.confirm({
        title: `${t("user.link")} ${label}`,
        body: t("user.linkConfirm"),
        okText: t("user.link"),
        onConfirm: doBind,
      });
    }
  };

  const detail = binding.bound
    ? binding.accountLabel
      ? `${binding.accountLabel} · ${t("user.linkedOn")} ${formatWhen(binding.linkedAt, "")}`.trim()
      : t("user.linkedNoLabel")
    : t("user.notLinked");

  return (
    <div className="oa-row" data-provider={label}>
      <span className="oa-ic">{PROVIDER_ICONS[provider]}</span>
      <div className="oa-main">
        <div className="oa-t">
          {label}
          {binding.bound && (
            <Badge variant="run" height={20}>
              {t("user.linked")}
            </Badge>
          )}
        </div>
        <div className="oa-d">{detail}</div>
      </div>
      <button className={`mini-btn ${binding.bound ? "no" : "ok"} oa-toggle`} onClick={onToggle} disabled={busy}>
        {busy ? t("common.loading") : binding.bound ? t("user.unlink") : t("user.link")}
      </button>
    </div>
  );
}

function ConnectedAccountsCard() {
  const t = useT();
  const { data, loading, error, refetch } = useApi<OAuthBinding[]>(() => listOAuthBindings(), []);
  const byProvider = new Map((data ?? []).map((b) => [b.provider, b]));
  const providers = getEnabledOAuthProviders();
  const ordered = PROVIDER_ORDER.map((p) => byProvider.get(p)).filter(
    (b): b is OAuthBinding => !!b && (b.bound || providers.some((item) => item.provider === b.provider)),
  );
  const last = ordered.filter((item) => item.bound).length === 1;

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("user.connectedAccountsSection")}</h3>
      </div>
      {loading && <div className="tiny muted">{t("common.loading")}</div>}
      {error && !loading && <div className="tiny neg">{error}</div>}
      {!loading && !error && (
        <div id="oauthList">
          {ordered.length === 0 ? (
            <div className="tiny muted">{t("login.oauthNotConfigured")}</div>
          ) : (
            ordered.map((b) => <OAuthRow key={b.provider} binding={b} last={last} onChanged={refetch} />)
          )}
        </div>
      )}
    </div>
  );
}

/* ============================ 活跃会话 ============================ */

function SessionsCard() {
  const ui = useUI();
  const t = useT();
  const { data, loading, error, refetch } = useApi<UserSession[]>(() => listSessions(), []);
  const sessions = data ?? [];

  const logoutAll = () => {
    ui.confirm({
      title: t("user.signOutAllQ"),
      body: t("user.signOutAllBody"),
      okText: t("user.signOutAll"),
      danger: true,
      onConfirm: () => {
        logoutAllSessions()
          .then(() => {
            ui.toast(t("user.signedOutAll"), "danger");
            refetch();
          })
          .catch((err) => fail(ui, err));
      },
    });
  };

  const logoutOne = (s: UserSession) => {
    ui.confirm({
      title: t("user.signOutOneQ"),
      body: `${t("user.signOutPre")} “${s.device}”，${t("user.signOutOneSuf")}`,
      okText: t("user.signOut"),
      danger: true,
      onConfirm: () => {
        logoutSession(s.id)
          .then(() => {
            ui.toast(t("user.signedOutOne"), "ok");
            refetch();
          })
          .catch((err) => fail(ui, err));
      },
    });
  };

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("user.sessionsSection")} · Sessions</h3>
        <button
          className="tiny"
          style={{ color: "var(--danger)", background: "none", border: 0, cursor: "pointer" }}
          onClick={logoutAll}
        >
          {t("user.signOutAll")}
        </button>
      </div>
      {loading && <div className="tiny muted">{t("common.loading")}</div>}
      {error && !loading && <div className="tiny neg">{error}</div>}
      {!loading && !error && sessions.length === 0 && <div className="tiny muted">{t("common.empty")}</div>}
      {!loading &&
        !error &&
        sessions.map((s) => (
          <div className="sess" key={s.id}>
            <span className="se-ic">
              <SessionIcon kind={s.deviceKind} />
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                {s.device}
                {s.current && (
                  <Badge variant="run" height={20}>
                    {t("user.current")}
                  </Badge>
                )}
              </div>
              <div className="tiny muted">
                {[s.location, formatWhen(s.lastActiveAt, "")].filter(Boolean).join(" · ")}
              </div>
            </div>
            {!s.current && (
              <button className="mini-btn no" onClick={() => logoutOne(s)}>
                {t("user.signOut")}
              </button>
            )}
          </div>
        ))}
    </div>
  );
}

/* ============================ 安全页聚合 ============================ */

function SecurityPanel() {
  return (
    <>
      <TwoFactorCard />
      <ConnectedAccountsCard />
      <SessionsCard />
    </>
  );
}

/* ============================ API Key ============================ */

const PERMISSION_LABEL_KEY: Record<ApiKeyPermission, string> = {
  read: "user.readOnly",
  read_write: "user.readWrite",
};

function ApiKeyTableRow({ row, onRevoke }: { row: ApiKey; onRevoke: (row: ApiKey) => void }) {
  const t = useT();
  return (
    <tr className="row-hover key-row" style={row.revoked ? { opacity: 0.5 } : undefined}>
      <td style={{ fontFamily: "var(--font-sans)" }}>{row.name}</td>
      <td className="tiny muted">{row.keyPrefix}</td>
      <td>
        <Badge variant="neutral" height={22}>
          {t(PERMISSION_LABEL_KEY[row.permission] ?? "user.readOnly")}
        </Badge>
      </td>
      <td className="tiny">{formatWhen(row.lastUsedAt, t("user.lastUsedNever"))}</td>
      <td>
        {row.revoked || !row.active ? (
          <Badge variant="neutral" height={22}>
            {t("status.disabled")}
          </Badge>
        ) : (
          <Badge variant="run" height={22}>
            {t("status.active")}
          </Badge>
        )}
      </td>
      <td>
        {!row.revoked && (
          <button className="mini-btn no" onClick={() => onRevoke(row)}>
            {t("common.revoke")}
          </button>
        )}
      </td>
    </tr>
  );
}

interface KeyDraft {
  name: string;
  permission: ApiKeyPermission;
  expiry: string;
}

const EXPIRY_DAYS: Record<string, number | null> = { never: null, "90": 90, "365": 365 };

/** 创建成功后的明文密钥展示弹窗（仅此一次）。 */
function showPlaintextKey(ui: ReturnType<typeof useUI>, t: Translate, name: string, plaintextKey: string) {
  ui.modal({
    title: t("user.keyCreatedTitle"),
    subtitle: t("user.keyCreatedSubtitle"),
    tone: "ok",
    content: (
      <div>
        <p className="tiny muted" style={{ marginBottom: 10 }}>
          {name}
        </p>
        <code
          style={{
            display: "block",
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid var(--line)",
            background: "var(--tint-solid, rgba(148,163,184,.08))",
            fontFamily: "var(--font-mono)",
            fontSize: 13,
            wordBreak: "break-all",
            userSelect: "all",
          }}
        >
          {plaintextKey}
        </code>
        <p className="tiny" style={{ color: "var(--warn)", marginTop: 10 }}>
          {t("user.keyCreatedWarn")}
        </p>
      </div>
    ),
    buttons: [
      {
        label: t("user.copyKey"),
        onClick: () => {
          void navigator.clipboard?.writeText(plaintextKey).then(
            () => ui.toast(t("user.keyCopied"), "ok"),
            () => ui.toast(t("user.keyCopyFailed"), "warn"),
          );
          return false;
        },
      },
      { label: t("common.close"), primary: true },
    ],
  });
}

function ApiKeyPanel() {
  const ui = useUI();
  const t = useT();
  const { data, loading, error, refetch } = useApi<ApiKey[]>(() => listApiKeys(), []);
  const keys = data ?? [];

  const onCreate = () => {
    const draft: KeyDraft = { name: "", permission: "read", expiry: "never" };
    ui.modal({
      title: t("user.createKeyTitle"),
      subtitle: t("user.createKeySubtitle"),
      tone: "brand",
      content: (
        <div className="form-grid">
          <div className="fg">
            <label>{t("th.name")}</label>
            <input
              placeholder={t("user.keyNamePlaceholder")}
              onChange={(e) => {
                draft.name = e.target.value;
              }}
            />
          </div>
          <div className="fg">
            <label>{t("th.permission")}</label>
            <select
              defaultValue="read"
              onChange={(e) => {
                draft.permission = e.target.value as ApiKeyPermission;
              }}
            >
              <option value="read">{t("user.readOnly")}</option>
              <option value="read_write">{t("user.readWrite")}</option>
            </select>
          </div>
          <div className="fg">
            <label>{t("user.expiry")}</label>
            <select
              defaultValue="never"
              onChange={(e) => {
                draft.expiry = e.target.value;
              }}
            >
              <option value="never">{t("user.never")}</option>
              <option value="90">{t("user.days90")}</option>
              <option value="365">{t("user.year1")}</option>
            </select>
          </div>
        </div>
      ),
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("common.create"),
          primary: true,
          onClick: () => {
            if (!draft.name.trim()) {
              ui.toast(t("user.keyNameRequired"), "warn");
              return false;
            }
            const payload: ApiKeyCreatePayload = {
              name: draft.name.trim(),
              permission: draft.permission,
              expiryDays: EXPIRY_DAYS[draft.expiry] ?? null,
            };
            createApiKey(payload)
              .then((created) => {
                refetch();
                showPlaintextKey(ui, t, created.name, created.plaintextKey);
              })
              .catch((err) => fail(ui, err));
          },
        },
      ],
    });
  };

  const onRevoke = (row: ApiKey) => {
    ui.confirm({
      title: t("user.revokeKeyQ"),
      body: `${t("common.revoke")} “${row.name}” ${t("user.revokeKeyBodySuf")}`,
      okText: t("common.revoke"),
      danger: true,
      onConfirm: () => {
        revokeApiKey(row.id)
          .then(() => {
            ui.toast(t("user.keyRevokedToast"), "danger");
            refetch();
          })
          .catch((err) => fail(ui, err));
      },
    });
  };

  return (
    <>
      <div className="panel card">
        <div className="card-head">
          <h3>
            {t("user.apiKeySection")} · {t("user.apiKeyAccess")}
          </h3>
          <button className="btn btn-primary btn-sm" id="createKeyBtn" onClick={onCreate}>
            {t("user.createKeyBtn")}
          </button>
        </div>
        <p className="tiny muted" style={{ marginBottom: 14 }}>
          {t("user.apiKeyDesc")}
        </p>
        {loading && <div className="tiny muted">{t("common.loading")}</div>}
        {error && !loading && <div className="tiny neg">{error}</div>}
        {!loading && !error && (
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("th.name")}</th>
                <th>{t("user.keyCol")}</th>
                <th>{t("th.permission")}</th>
                <th>{t("user.lastUsedCol")}</th>
                <th>{t("th.status")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={6} className="tiny muted" style={{ textAlign: "center", padding: "14px 0" }}>
                    {t("common.empty")}
                  </td>
                </tr>
              ) : (
                keys.map((row) => <ApiKeyTableRow key={row.id} row={row} onRevoke={onRevoke} />)
              )}
            </tbody>
          </table>
        )}
      </div>
      <div className="risk-strip" style={{ marginTop: 16 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        <p className="risk-note">{t("user.apiKeyRisk")}</p>
      </div>
    </>
  );
}

/* ============================ 套餐与用量 ============================ */

function UsageBars({ bars }: { bars: UsageBar[] }) {
  const t = useT();
  const colorFor = (b: UsageBar): string => {
    if (b.limit === -1) return "var(--success)";
    const pct = b.limit > 0 ? b.used / b.limit : 0;
    if (pct >= 0.9) return "var(--warn)";
    if (pct >= 0.6) return "var(--blue)";
    return "var(--brand)";
  };
  return (
    <>
      {bars.map((b) => (
        <div className="usage-bar" key={b.metric}>
          <div className="ub-top">
            <span>{b.label}</span>
            <span className="mono">{b.limit === -1 ? t("user.usageUnlimited") : b.value}</span>
          </div>
          <Meter width={b.width} color={colorFor(b)} />
        </div>
      ))}
    </>
  );
}

function PlanPanel() {
  const t = useT();
  const ui = useUI();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, refreshProfile } = useAuth();
  const sub = useApi<CurrentSubscription>(() => getSubscription(), []);
  const usage = useApi<UsageBar[]>(() => getUsage(), []);
  const invoices = useApi<Invoice[]>(() => listInvoices(), []);
  const plans = useApi<Plan[]>(() => listPlans(), []);

  const [attempt, setAttempt] = useState(0);
  const [profileError, setProfileError] = useState(false);
  const billing = searchParams.get("billing");
  const returned = billing === "success" || billing === "portal" ? billing : null;
  const waiting = returned === "success" && (!sub.data || sub.data.planCode === "free");
  const retry = () => {
    setAttempt(0);
    sub.refetch();
    usage.refetch();
    invoices.refetch();
  };
  const { cancel, pending } = useSubscription(retry);
  const reload = sub.refetch;
  const reloadUsage = usage.refetch;
  const reloadInvoices = invoices.refetch;
  useEffect(() => {
    if (!waiting || sub.loading || sub.error || attempt >= 5) return;
    const timeout = window.setTimeout(() => {
      setAttempt((value) => value + 1);
      reload();
    }, 1800);
    return () => window.clearTimeout(timeout);
  }, [waiting, sub.loading, sub.error, attempt, reload]);

  useEffect(() => {
    if (!sub.data || sub.loading || sub.error || waiting) return;
    if (!returned && sub.data.planCode === user?.plan && !profileError) return;
    let active = true;
    void refreshProfile().then(() => {
      if (!active) return;
      setProfileError(false);
      if (returned) {
        reloadUsage();
        reloadInvoices();
        navigate("/user?tab=plan", { replace: true });
      }
    }).catch(() => { if (active) setProfileError(true); });
    return () => { active = false; };
  }, [sub.data, sub.loading, sub.error, returned, waiting, user?.plan, refreshProfile, navigate, reloadUsage, reloadInvoices]);

  const onDownloadInvoice = (invoiceId: number) => {
    downloadInvoice(invoiceId)
      .then((result) => {
        if (result.url) {
          const url = resolveStripeHostedUrl(result.url);
          if (!url) {
            ui.toast(t("subscription.invoiceUnavailable"), "danger");
            return;
          }
          window.location.assign(url);
          return;
        }
        if (result.contentBase64) {
          downloadBase64(result.filename, result.contentType, result.contentBase64);
          return;
        }
        ui.toast(t("subscription.invoiceUnavailable"), "danger");
      })
      .catch((err) => fail(ui, err));
  };

  if (!user) return null;

  const planCode = sub.data?.planCode ?? user.plan;
  // 套餐元数据（名称 / 特性 / 价格）取自后端 /plans，前端不再维护本地副本。
  const plan = plans.data?.find((p) => p.id === planCode) ?? null;
  const isFree = planCode === "free";
  const stripeEnabled = sub.data?.stripeEnabled ?? false;
  const checking = waiting && attempt < 5 && !sub.error;
  const blocked = !sub.data || !!sub.error || (!!returned && !profileError) || pending || sub.loading;
  const unitPrice = sub.data?.unitPrice ?? plan?.priceMonthly ?? 0;
  const renewalLabel = formatWhen(sub.data?.currentPeriodEnd ?? null, "");

  return (
    <>
      <div className="card-head billing-refresh">
        <span role="status" className="tiny muted">
          {sub.error ? t("subscription.retry") : checking ? t("subscription.checking")
            : waiting || profileError ? t("subscription.verifyStatus") : ""}
        </span>
        <button className="mini-btn" disabled={sub.loading || checking || usage.loading || invoices.loading} onClick={retry}>
          {t(sub.loading || usage.loading || invoices.loading ? "common.loading" : "subscription.refresh")}
        </button>
      </div>
      <div className="grid g-2" style={{ marginBottom: 16 }}>
        <div
          className="panel card"
          style={{
            borderColor: "var(--line-hi)",
            background: "linear-gradient(180deg,rgba(94,234,212,.06),rgba(var(--tint),.5))",
          }}
        >
          <div className="card-head">
            <h3>
              {t("user.currentPlanLabel")} · {t(`subscription.plan.${planCode}`)}
            </h3>
            {sub.data && <Badge variant={isFree ? "neutral" : "run"} height={24} dot={!isFree}>
              {isFree ? t("subscription.plan.free") : t("status.valid")}
            </Badge>}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "6px 0 14px" }}>
            <span className="stat-lg" style={{ fontSize: 30 }}>
              {sub.data ? "$" + unitPrice : "—"}
            </span>
            <span className="muted">
              {isFree
                ? t("pricing.freeForever")
                : `/ ${t("pricing.perMonth")}${renewalLabel ? ` · ${t("user.nextRenewal")} ${renewalLabel}` : ""}`}
            </span>
          </div>
          {(plan?.features ?? []).map((f) => (
            <div className="plan-feat" key={f}>
              <CheckIcon />
              {t(f)}
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            {blocked ? <span className="tiny muted">{t(pending || sub.loading || checking ? "common.loading" : "subscription.verifyStatus")}</span> : isFree ? (
              <Link className="btn btn-primary btn-sm" to="/pricing">
                {t("subscription.upgrade")}
              </Link>
            ) : (
              <>
                <Link className="btn btn-primary btn-sm" to="/pricing">
                  {t("subscription.switchPlan")}
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={() => cancel(stripeEnabled)}>
                  {stripeEnabled ? t("subscription.manageBilling") : t("subscription.cancelPlan")}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="panel card">
          <div className="card-head">
            <h3>{t("user.usageThisMonth")}</h3>
          </div>
          {usage.loading && !usage.data && <div className="tiny muted">{t("common.loading")}</div>}
          {usage.error && !usage.loading && <div className="tiny neg">{usage.error}</div>}
          {(!usage.loading || usage.data) && !usage.error && (usage.data?.length ? <UsageBars bars={usage.data} /> : <div className="tiny muted">{t("common.empty")}</div>)}
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("user.billing")}</h3>
        </div>
        {invoices.loading && !invoices.data && <div className="tiny muted">{t("common.loading")}</div>}
        {invoices.error && !invoices.loading && <div className="tiny neg">{invoices.error}</div>}
        {(!invoices.loading || invoices.data) && !invoices.error && (
          (invoices.data?.length ?? 0) === 0 ? (
            <p className="tiny muted" style={{ padding: "8px 2px" }}>
              {t("user.noBilling")}
            </p>
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t("th.date")}</th>
                  <th>{t("user.itemCol")}</th>
                  <th className="mono">{t("th.amount")}</th>
                  <th>{t("th.status")}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoices.data!.map((b) => (
                  <tr className="row-hover" key={b.id}>
                    <td className="mono tiny">{formatWhen(b.issuedAt, "—")}</td>
                    <td>{b.item}</td>
                    <td className="mono">{formatAmount(b.amount, b.currency)}</td>
                    <td>
                      <Badge variant={b.status === "paid" ? "run" : b.status === "pending" ? "warn" : "neutral"} height={22}>
                        {b.status === "paid" ? t("status.paid") : b.status === "pending" ? t("status.pending") : t("user.invoiceRefunded")}
                      </Badge>
                    </td>
                    <td>
                      <button className="mini-btn ok" onClick={() => onDownloadInvoice(b.id)}>
                        {t("common.export")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </>
  );
}

/* ============================ 页面骨架 ============================ */

function buildTabs(t: Translate): PtabItem[] {
  return [
    { key: "profile", label: t("user.tab.profile"), content: <ProfilePanel /> },
    { key: "security", label: t("user.tab.security"), content: <SecurityPanel /> },
    { key: "apikey", label: t("user.tab.apiKey"), content: <ApiKeyPanel /> },
    { key: "plan", label: t("user.tab.plan"), content: <PlanPanel /> },
  ];
}

export function UserCenterPage() {
  const [params] = useSearchParams();
  const initialTab = params.get("tab") ?? (params.has("billing") ? "plan" : "");
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const { user } = useAuth();
  if (!user) return null;

  return (
    <>
      <Topbar title={t("user.title")} subtitle={t("user.subtitle")} />
      <div className="content pg-user" ref={contentRef}>
        <div className="uc-head" data-rise data-order={1}>
          <Avatar url={user.avatarUrl} letter={user.letter} className="uc-av" />
          <div style={{ flex: 1 }}>
            <div className="uc-name">{user.name}</div>
            <div className="uc-meta">
              <span>{user.email}</span>
              <span className="sep" style={{ width: 1, height: 13, background: "var(--line)" }} />
              <Badge variant="dry" height={22} dot={false}>
                {t(accountTagline(user))}
              </Badge>
            </div>
          </div>
        </div>

        <div data-rise data-order={2}>
          <div style={{ maxWidth: 880 }}>
            <Ptabs key={sessionScope()} items={buildTabs(t)} defaultKey={["security", "apikey", "plan"].includes(initialTab) ? initialTab : "profile"} />
          </div>
        </div>
      </div>
    </>
  );
}
