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
        <h3>{t("基本信息")} · Profile</h3>
      </div>
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg">
          <label>{t("用户名")}</label>
          <input defaultValue={user.name} />
        </div>
        <div className="fg">
          <label>{t("显示名称")}</label>
          <input defaultValue={user.name.split(" ")[0].toLowerCase()} />
        </div>
        <div className="fg">
          <label>{t("邮箱")}</label>
          <input defaultValue={user.email} />
        </div>
        <div className="fg">
          <label>{t("手机（可选）")}</label>
          <input defaultValue="+86 ····8821" />
        </div>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("简介")}</label>
          <input defaultValue={t("量化交易者 · 专注趋势与均值回归策略")} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button className="btn btn-primary btn-sm" onClick={() => ui.toast(t("资料已保存"), "ok")}>
          {t("保存")}
        </button>
        <button className="btn btn-ghost btn-sm">{t("取消")}</button>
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
    ui.toast(`${base.name} ${t("绑定成功")}`, "ok");
  };
  const doUnbind = () => {
    setBound(false);
    setJustBound(false);
    ui.toast(`${base.name} ${t("已解绑")}`, "danger");
  };

  const onToggle = () => {
    if (bound) {
      ui.confirm({
        title: `${t("解绑")} ${base.name} ${t("账号？")}`,
        body: `${t("解绑后将无法使用")} ${base.name} ${t("登录，可随时重新绑定。请确保至少保留一种登录方式。")}`,
        okText: t("解绑"),
        danger: true,
        onConfirm: doUnbind,
      });
    } else {
      doBind();
    }
  };

  const detailNode = !bound
    ? t("未绑定 · 点击绑定可通过该账号登录")
    : justBound
      ? `${t("刚刚绑定 · 现在可使用")} ${base.name} ${t("一键登录")}`
      : (bound ? base.detail : t(base.unboundDetail));

  return (
    <div className="oa-row" data-provider={base.name}>
      <span className="oa-ic">{base.icon}</span>
      <div className="oa-main">
        <div className="oa-t">
          {base.name}
          {bound && (
            <Badge variant="run" height={20}>
              {t("已绑定")}
            </Badge>
          )}
        </div>
        <div className="oa-d">{detailNode}</div>
      </div>
      <button className={`mini-btn ${bound ? "no" : "ok"} oa-toggle`} onClick={onToggle}>
        {bound ? t("解绑") : t("绑定")}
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
      title: t("退出全部会话？"),
      body: t("将登出除当前设备外的所有会话，其它设备需重新登录。"),
      okText: t("全部退出"),
      danger: true,
      toast: t("已退出全部其它会话"),
    });
  };

  const logoutOne = (id: string, label: string) => {
    ui.confirm({
      title: t("退出该会话？"),
      body: `${t("将登出")} “${label}”，${t("该设备需重新登录。")}`,
      okText: t("退出"),
      danger: true,
      onConfirm: () => {
        setExited((m) => ({ ...m, [id]: true }));
        ui.toast(t("已退出该会话"), "ok");
      },
    });
  };

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("活跃会话 · Sessions")}</h3>
        <button className="tiny" style={{ color: "var(--danger)", background: "none", border: 0, cursor: "pointer" }} onClick={logoutAll}>
          {t("退出全部")}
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
                  {t("当前")}
                </Badge>
              )}
            </div>
            <div className="tiny muted">{s.meta}</div>
          </div>
          {!s.current && !exited[s.id] && (
            <button className="mini-btn no" onClick={() => logoutOne(s.id, typeof s.device === "string" ? s.device : t("该设备"))}>
              {t("退出")}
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
          <h3>{t("修改密码 · Password")}</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg" style={{ gridColumn: "1/-1" }}>
            <label>{t("当前密码")}</label>
            <input type="password" defaultValue="········" />
          </div>
          <div className="fg">
            <label>{t("新密码")}</label>
            <input type="password" placeholder={t("至少 8 位")} />
          </div>
          <div className="fg">
            <label>{t("确认新密码")}</label>
            <input type="password" placeholder={t("再次输入")} />
          </div>
        </div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={() => ui.toast(t("密码已更新"), "ok")}>
          {t("更新密码")}
        </button>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("两步验证 · 2FA")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("身份验证器 App (TOTP)")}</div>
            <div className="sr-d">{t("推荐开启，用于登录与高风险操作二次验证。")}</div>
          </div>
          <Badge variant="run" height={24}>
            {t("已开启")}
          </Badge>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("实盘操作要求 2FA")}</div>
            <div className="sr-d">{t("启用实盘、修改风控规则时要求二次验证。")}</div>
          </div>
          <Switch defaultOn />
        </div>
      </div>

      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("第三方账号绑定 · Connected Accounts")}</h3>
        </div>
        <p className="tiny muted" style={{ marginBottom: 8 }}>
          {t("将第三方账号绑定到当前邮箱账户后，可直接通过该账号一键登录 StratArk，无需输入密码。至少保留一种登录方式。")}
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
      title: t("撤销 API Key？"),
      body: `${t("撤销")} “${row.name}” ${t("后，使用该密钥的程序将立即失去访问权限，且不可恢复。")}`,
      okText: t("撤销"),
      danger: true,
      onConfirm: () => {
        setRevoked(true);
        ui.toast(t("API Key 已撤销"), "danger");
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
            {t("已停用")}
          </Badge>
        ) : (
          <Badge variant="run" height={22}>
            {t("活跃")}
          </Badge>
        )}
      </td>
      <td>
        {!revoked && (
          <button className="mini-btn no" onClick={onRevoke}>
            {t("撤销")}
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
      title: t("创建 API Key"),
      subtitle: t("密钥仅在创建时展示一次，请妥善保存"),
      tone: "brand",
      content: (
        <div className="form-grid">
          <div className="fg">
            <label>{t("名称")}</label>
            <input placeholder={t("例如 Trading Bot")} />
          </div>
          <div className="fg">
            <label>{t("权限 Permission")}</label>
            <select>
              <option>{t("只读")}</option>
              <option>{t("读写")}</option>
            </select>
          </div>
          <div className="fg">
            <label>{t("到期 Expiry")}</label>
            <select>
              <option>{t("永不")}</option>
              <option>{t("90 天")}</option>
              <option>{t("1 年")}</option>
            </select>
          </div>
        </div>
      ),
      buttons: [
        { label: t("取消") },
        {
          label: t("创建"),
          primary: true,
          onClick: () => {
            ui.toast(t("API Key 已创建 · 请立即复制保存"), "ok");
          },
        },
      ],
    });
  };

  return (
    <>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("平台 API Key · Programmatic Access")}</h3>
          <button className="btn btn-primary btn-sm" id="createKeyBtn" onClick={onCreate}>
            {t("+ 创建 Key")}
          </button>
        </div>
        <p className="tiny muted" style={{ marginBottom: 14 }}>
          {t("用于以编程方式访问 StratArk API。密钥仅创建时展示一次，加密存储且不明文显示。")}
        </p>
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("名称")}</th>
              <th>Key</th>
              <th>{t("权限")}</th>
              <th>{t("最近使用")}</th>
              <th>{t("状态")}</th>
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
        <p className="risk-note">
          {t("请妥善保管 API Key，切勿泄露或提交到代码仓库。若怀疑泄露，请立即撤销并重新生成。")}
        </p>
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
  const invoice = () => ui.toast(t("发票已生成 · 开始下载"), "ok");

  const billing = isFree
    ? []
    : ["2026-06-06", "2026-05-06", "2026-04-06"].map((date) => ({
        date,
        item: `${t(plan.name)} · ${t("月度订阅")}`,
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
              {t("当前套餐")} · {t(plan.name)}
            </h3>
            <Badge variant={isFree ? "neutral" : "run"} height={24} dot={!isFree}>
              {isFree ? t("免费") : t("有效")}
            </Badge>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "6px 0 14px" }}>
            <span className="stat-lg" style={{ fontSize: 30 }}>
              ${plan.priceMonthly}
            </span>
            <span className="muted">
              {isFree ? t("永久免费") : `/ ${t("月")} · ${t("下次续费")} 2026-07-06`}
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
                {t("升级")}
              </Link>
            ) : (
              <>
                <Link className="btn btn-primary btn-sm" to="/pricing">
                  {t("切换套餐")}
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={cancel}>
                  {t("取消订阅")}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="panel card">
          <div className="card-head">
            <h3>{t("本月用量")} · Usage</h3>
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
          <h3>{t("账单记录")} · Billing</h3>
        </div>
        {billing.length === 0 ? (
          <p className="tiny muted" style={{ padding: "8px 2px" }}>
            {t("暂无账单记录 · 免费版无需付费")}
          </p>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("日期")}</th>
                <th>{t("项目")}</th>
                <th className="mono">{t("金额")}</th>
                <th>{t("状态")}</th>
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
                      {t("已支付")}
                    </Badge>
                  </td>
                  <td>
                    <button className="tiny" style={{ color: "var(--brand)", background: "none", border: 0, cursor: "pointer" }} onClick={invoice}>
                      {t("发票")}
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
    { key: "profile", label: t("个人资料"), content: <ProfilePanel /> },
    { key: "security", label: t("安全"), content: <SecurityPanel /> },
    { key: "apikey", label: "API Key", content: <ApiKeyPanel /> },
    { key: "plan", label: t("套餐与用量"), content: <PlanPanel /> },
  ];
}

function EditAvatarButton() {
  const ui = useUI();
  const t = useT();
  return (
    <button className="btn btn-ghost btn-sm" onClick={() => ui.toast(t("头像已更新"), "ok")}>
      {t("编辑头像")}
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
      <Topbar title={`${t("用户中心")} User Center`} subtitle={t("个人资料 · 安全 · API Key · 套餐与用量")} />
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
              <span className="tiny muted">{t("加入于 2025-11 · 已验证邮箱")}</span>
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
