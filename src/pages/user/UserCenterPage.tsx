import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { accountTagline, useAuth } from "@/auth/auth";
import { planById, usageForPlan } from "@/subscription/plans";
import { useSubscription } from "@/subscription/useSubscription";
import { Badge } from "@/components/Badge";
import { Meter } from "@/components/Meter";
import { Switch } from "@/components/Switch";
import { Ptabs } from "@/components/Ptabs";
import type { PtabItem } from "@/components/Ptabs";
import { API_KEYS, OAUTH_PROVIDERS, SESSIONS, type ApiKeyRow } from "@/pages/user/data";
import "@/pages/user/user.css";

const CheckIcon = () => (
  <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/** 会话设备图标（内嵌 SVG，替换设计稿 emoji）。 */
const SessIcon = ({ kind }: { kind: string }) => (
  <svg width="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
    {kind === "mobile" ? (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18h2" />
      </>
    ) : (
      <>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    )}
  </svg>
);

function ProfilePanel() {
  const ui = useUI();
  const t = useT();
  const { user } = useAuth();
  return (
    <div className="panel card" key={user.id}>
      <div className="card-head">
        <h3>{t("user.basicInfo")} · Profile</h3>
      </div>
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg">
          <label>{t("user.username")}</label>
          <input defaultValue={user.name} />
        </div>
        <div className="fg">
          <label>{t("user.displayName")}</label>
          <input defaultValue={user.name.split(" ")[0].toLowerCase()} />
        </div>
        <div className="fg">
          <label>{t("user.email")}</label>
          <input defaultValue={user.email} />
        </div>
        <div className="fg">
          <label>{t("user.phone")}</label>
          <input defaultValue="+86 ····8821" />
        </div>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("user.bio")}</label>
          <input defaultValue={t("user.bioValue")} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button className="btn btn-primary btn-sm" onClick={() => ui.toast(t("user.profileSaved"), "ok")}>
          {t("common.save")}
        </button>
        <button className="btn btn-ghost btn-sm">{t("common.cancel")}</button>
      </div>
    </div>
  );
}

/** 第三方账号绑定行（对应设计稿 .oa-row）。绑定/解绑切换，解绑前二次确认。 */
function OAuthRow({ index }: { index: number }) {
  const ui = useUI();
  const t = useT();
  const base = OAUTH_PROVIDERS[index];
  const [bound, setBound] = useState(base.bound);
  const [justBound, setJustBound] = useState(false);

  const doBind = () => {
    setBound(true);
    setJustBound(true);
    ui.toast(`${base.name} ${t("user.linkedToast")}`, "ok");
  };
  const doUnbind = () => {
    setBound(false);
    setJustBound(false);
    ui.toast(`${base.name} ${t("user.unlinkedToast")}`, "danger");
  };

  const onToggle = () => {
    if (bound) {
      ui.confirm({
        title: `${t("user.unlink")} ${base.name} ${t("user.accountQ")}`,
        body: `${t("user.unlinkBodyPre")} ${base.name} ${t("user.unlinkBodySuf")}`,
        okText: t("user.unlink"),
        danger: true,
        onConfirm: doUnbind,
      });
    } else {
      doBind();
    }
  };

  const detailNode = !bound
    ? t("user.notLinked")
    : justBound
      ? `${t("user.justLinkedPre")} ${base.name} ${t("user.oneClickSignIn")}`
      : (bound ? base.detail : t(base.unboundDetail));

  return (
    <div className="oa-row" data-provider={base.name}>
      <span className="oa-ic">{base.icon}</span>
      <div className="oa-main">
        <div className="oa-t">
          {base.name}
          {bound && (
            <Badge variant="run" height={20}>
              {t("user.linked")}
            </Badge>
          )}
        </div>
        <div className="oa-d">{detailNode}</div>
      </div>
      <button className={`mini-btn ${bound ? "no" : "ok"} oa-toggle`} onClick={onToggle}>
        {bound ? t("user.unlink") : t("user.link")}
      </button>
    </div>
  );
}

/** 活跃会话面板（含「退出全部」与单会话退出）。 */
function SessionsCard() {
  const ui = useUI();
  const t = useT();
  const [exited, setExited] = useState<Record<string, boolean>>({});

  const logoutAll = () => {
    ui.confirm({
      title: t("user.signOutAllQ"),
      body: t("user.signOutAllBody"),
      okText: t("user.signOutAll"),
      danger: true,
      toast: t("user.signedOutAll"),
    });
  };

  const logoutOne = (id: string, label: string) => {
    ui.confirm({
      title: t("user.signOutOneQ"),
      body: `${t("user.signOutPre")} “${label}”，${t("user.signOutOneSuf")}`,
      okText: t("user.signOut"),
      danger: true,
      onConfirm: () => {
        setExited((m) => ({ ...m, [id]: true }));
        ui.toast(t("user.signedOutOne"), "ok");
      },
    });
  };

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("user.sessionsSection")} · Sessions</h3>
        <button className="tiny" style={{ color: "var(--danger)", background: "none", border: 0, cursor: "pointer" }} onClick={logoutAll}>
          {t("user.signOutAll")}
        </button>
      </div>
      {SESSIONS.map((s) => (
        <div className="sess" key={s.id} style={exited[s.id] ? { opacity: 0.4 } : undefined}>
          <span className="se-ic">
            <SessIcon kind={s.icon} />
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
            <div className="tiny muted">{s.meta}</div>
          </div>
          {!s.current && !exited[s.id] && (
            <button className="mini-btn no" onClick={() => logoutOne(s.id, typeof s.device === "string" ? s.device : t("user.thisDevice"))}>
              {t("user.signOut")}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function SecurityPanel() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("user.passwordSection")} · Password</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg" style={{ gridColumn: "1/-1" }}>
            <label>{t("user.currentPassword")}</label>
            <input type="password" defaultValue="········" />
          </div>
          <div className="fg">
            <label>{t("user.newPassword")}</label>
            <input type="password" placeholder={t("user.atLeast8")} />
          </div>
          <div className="fg">
            <label>{t("user.confirmPassword")}</label>
            <input type="password" placeholder={t("user.reenter")} />
          </div>
        </div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={() => ui.toast(t("user.passwordUpdated"), "ok")}>
          {t("user.updatePassword")}
        </button>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("user.twoFactorSection")} · 2FA</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("user.totp")}</div>
            <div className="sr-d">{t("user.totpDesc")}</div>
          </div>
          <Badge variant="run" height={24}>
            {t("status.enabled")}
          </Badge>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("user.require2fa")}</div>
            <div className="sr-d">{t("user.require2faDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("user.connectedAccountsSection")} · Connected Accounts</h3>
        </div>
        <p className="tiny muted" style={{ marginBottom: 8 }}>
          {t("user.connectedAccountsDesc")}
        </p>
        <div id="oauthList">
          {OAUTH_PROVIDERS.map((_, i) => (
            <OAuthRow key={OAUTH_PROVIDERS[i].name} index={i} />
          ))}
        </div>
      </div>

      <SessionsCard />
    </>
  );
}

/** 单个 API Key 行（撤销后降透明并隐藏按钮）。 */
function ApiKeyTableRow({ row }: { row: ApiKeyRow }) {
  const ui = useUI();
  const t = useT();
  const [revoked, setRevoked] = useState(row.revoked ?? false);

  const onRevoke = () => {
    ui.confirm({
      title: t("user.revokeKeyQ"),
      body: `${t("common.revoke")} “${row.name}” ${t("user.revokeKeyBodySuf")}`,
      okText: t("common.revoke"),
      danger: true,
      onConfirm: () => {
        setRevoked(true);
        ui.toast(t("user.keyRevokedToast"), "danger");
      },
    });
  };

  return (
    <tr className="row-hover key-row" style={revoked ? { opacity: 0.5 } : undefined}>
      <td style={{ fontFamily: "var(--font-sans)" }}>{row.name}</td>
      <td className="tiny muted">{row.key}</td>
      <td>
        <Badge variant="neutral" height={22}>
          {t(row.permission)}
        </Badge>
      </td>
      <td className="tiny">{t(row.lastUsed)}</td>
      <td>
        {revoked ? (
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
        {!revoked && (
          <button className="mini-btn no" onClick={onRevoke}>
            {t("common.revoke")}
          </button>
        )}
      </td>
    </tr>
  );
}

function ApiKeyPanel() {
  const ui = useUI();
  const t = useT();

  const onCreate = () => {
    ui.modal({
      title: t("user.createKeyTitle"),
      subtitle: t("user.createKeySubtitle"),
      tone: "brand",
      content: (
        <div className="form-grid">
          <div className="fg">
            <label>{t("th.name")}</label>
            <input placeholder={t("user.keyNamePlaceholder")} />
          </div>
          <div className="fg">
            <label>{t("th.permission")}</label>
            <select>
              <option>{t("user.readOnly")}</option>
              <option>{t("user.readWrite")}</option>
            </select>
          </div>
          <div className="fg">
            <label>{t("user.expiry")}</label>
            <select>
              <option>{t("user.never")}</option>
              <option>{t("user.days90")}</option>
              <option>{t("user.year1")}</option>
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
            ui.toast(t("user.keyCreatedToast"), "ok");
          },
        },
      ],
    });
  };

  return (
    <>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("user.apiKeySection")} · Programmatic Access</h3>
          <button className="btn btn-primary btn-sm" id="createKeyBtn" onClick={onCreate}>
            {t("user.createKeyBtn")}
          </button>
        </div>
        <p className="tiny muted" style={{ marginBottom: 14 }}>
          {t("user.apiKeyDesc")}
        </p>
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("th.name")}</th>
              <th>Key</th>
              <th>{t("th.permission")}</th>
              <th>{t("user.lastUsedCol")}</th>
              <th>{t("th.status")}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {API_KEYS.map((row) => (
              <ApiKeyTableRow key={row.id} row={row} />
            ))}
          </tbody>
        </table>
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

function PlanPanel() {
  const ui = useUI();
  const t = useT();
  const { user } = useAuth();
  const { cancel } = useSubscription();
  const plan = planById(user.plan);
  const isFree = user.plan === "free";
  const usage = usageForPlan(user.plan);
  const invoice = () => ui.toast(t("user.invoiceGenerated"), "ok");

  const billing = isFree
    ? []
    : ["2026-06-06", "2026-05-06", "2026-04-06"].map((date) => ({
        date,
        item: `${t(plan.name)} · ${t("user.monthlySub")}`,
        amount: `$${plan.priceMonthly}.00`,
      }));

  return (
    <>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 16 }}>
        <div
          className="panel card"
          style={{
            borderColor: "var(--line-hi)",
            background: "linear-gradient(180deg,rgba(94,234,212,.06),rgba(var(--tint),.5))",
          }}
        >
          <div className="card-head">
            <h3>
              {t("user.currentPlanLabel")} · {t(plan.name)}
            </h3>
            <Badge variant={isFree ? "neutral" : "run"} height={24} dot={!isFree}>
              {isFree ? t("subscription.plan.free") : t("status.valid")}
            </Badge>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "6px 0 14px" }}>
            <span className="stat-lg" style={{ fontSize: 30 }}>
              ${plan.priceMonthly}
            </span>
            <span className="muted">
              {isFree ? t("pricing.freeForever") : `/ ${t("pricing.perMonth")} · ${t("user.nextRenewal")} 2026-07-06`}
            </span>
          </div>
          {plan.features.map((f) => (
            <div className="plan-feat" key={f}>
              <CheckIcon />
              {t(f)}
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            {isFree ? (
              <Link className="btn btn-primary btn-sm" to="/pricing">
                {t("subscription.upgrade")}
              </Link>
            ) : (
              <>
                <Link className="btn btn-primary btn-sm" to="/pricing">
                  {t("subscription.switchPlan")}
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={cancel}>
                  {t("subscription.cancelPlan")}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="panel card">
          <div className="card-head">
            <h3>{t("user.usageThisMonth")} · Usage</h3>
          </div>
          {usage.map((u) => (
            <div className="usage-bar" key={u.label}>
              <div className="ub-top">
                <span>{t(u.label)}</span>
                <span className="mono">{t(u.value)}</span>
              </div>
              <Meter width={u.width} color={u.color} />
            </div>
          ))}
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("user.billing")} · Billing</h3>
        </div>
        {billing.length === 0 ? (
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
              {billing.map((b) => (
                <tr className="row-hover" key={b.date}>
                  <td className="mono tiny">{b.date}</td>
                  <td>{b.item}</td>
                  <td className="mono">{b.amount}</td>
                  <td>
                    <Badge variant="run" height={22}>
                      {t("status.paid")}
                    </Badge>
                  </td>
                  <td>
                    <button className="tiny" style={{ color: "var(--brand)", background: "none", border: 0, cursor: "pointer" }} onClick={invoice}>
                      {t("user.invoice")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function buildTabs(t: (s: string) => string): PtabItem[] {
  return [
    { key: "profile", label: t("user.tab.profile"), content: <ProfilePanel /> },
    { key: "security", label: t("user.tab.security"), content: <SecurityPanel /> },
    { key: "apikey", label: "API Key", content: <ApiKeyPanel /> },
    { key: "plan", label: t("user.tab.plan"), content: <PlanPanel /> },
  ];
}

function EditAvatarButton() {
  const ui = useUI();
  const t = useT();
  return (
    <button className="btn btn-ghost btn-sm" onClick={() => ui.toast(t("user.avatarUpdated"), "ok")}>
      {t("user.editAvatar")}
    </button>
  );
}

export function UserCenterPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const { user } = useAuth();

  return (
    <>
      <Topbar title={`${t("user.title")} User Center`} subtitle={t("user.subtitle")} />
      <div className="content pg-user" ref={contentRef}>
        <div className="uc-head" data-rise data-order={1}>
          <div className="uc-av">{user.letter}</div>
          <div style={{ flex: 1 }}>
            <div className="uc-name">{user.name}</div>
            <div className="uc-meta">
              <span>{user.email}</span>
              <span className="sep" style={{ width: 1, height: 13, background: "var(--line)" }} />
              <Badge variant="dry" height={22} dot={false}>
                {t(accountTagline(user))}
              </Badge>
              <span className="tiny muted">{t("user.joined")}</span>
            </div>
          </div>
          <EditAvatarButton />
        </div>

        <div data-rise data-order={2}>
          <div style={{ maxWidth: 880 }}>
            <Ptabs items={buildTabs(t)} defaultKey="profile" />
          </div>
        </div>
      </div>
    </>
  );
}
