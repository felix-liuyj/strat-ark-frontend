import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { FG } from "@/components/Field";
import {
  checkIcon,
  CHECK_PASS_COLOR,
  CHECK_WARN_COLOR,
  PROVIDER_OPTIONS,
  providerMeta,
  STATUS_BADGE_VARIANT,
  STATUS_KEY,
} from "@/pages/exchanges/data";
import {
  createExchange,
  deleteExchange,
  getExchangePermissions,
  listExchanges,
  setDefaultExchange,
  syncExchangeBalance,
  testExchangeConnection,
  testExchangeCredentials,
  updateExchange,
} from "@/api/exchanges";
import type {
  ExchangeAccount,
  ExchangeConnectionTestResult,
  ExchangePermissionDetail,
  ExchangeProvider,
} from "@/types/exchanges";
import "@/pages/exchanges/exchanges.css";

type Translate = (key: string) => string;

/** 添加/编辑交易所表单的可变草稿，挂在调用方 ref 上，避免 modal content 与提交回调的状态隔离。 */
interface ExchangeFormDraft {
  provider: ExchangeProvider;
  name: string;
  apiKey: string;
  apiSecret: string;
  passphrase: string;
  ipWhitelist: string;
}

/** 交易所表单弹窗内容（受控写入外部 draft）。编辑态下凭证留空表示不更新。 */
function ExchangeFormContent({ draft, editing }: { draft: ExchangeFormDraft; editing: boolean }) {
  const t = useT();
  const [provider, setProvider] = useState(draft.provider);
  return (
    <div className="form-grid exchange-form">
      <FG label={t("exchanges.exchange")}>
        <select
          aria-label={t("exchanges.exchange")}
          value={provider}
          disabled={editing}
          onChange={(e) => {
            draft.provider = e.target.value as ExchangeProvider;
            draft.apiKey = draft.apiSecret = draft.passphrase = "";
            setProvider(draft.provider);
          }}
        >
          {PROVIDER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {t(opt.labelKey)}
            </option>
          ))}
        </select>
      </FG>
      <FG label={t("exchanges.accountName")}>
        <input
          aria-label={t("exchanges.accountName")} maxLength={120}
          defaultValue={draft.name}
          placeholder={t("exchanges.accountNamePh")}
          onChange={(e) => {
            draft.name = e.target.value;
          }}
        />
      </FG>
      <FG label={editing ? t("exchanges.apiKeyEdit") : t("exchanges.apiKeyLabel")}>
        <input
          key={provider} autoComplete="new-password" maxLength={512}
          type="password"
          aria-label={t("exchanges.apiKeyLabel")}
          placeholder={editing ? t("exchanges.keepUnchanged") : t("exchanges.pasteApiKey")}
          onChange={(e) => {
            draft.apiKey = e.target.value;
          }}
        />
      </FG>
      <FG label={editing ? t("exchanges.apiSecretEdit") : t("exchanges.apiSecretLabel")}>
        <input
          key={provider} autoComplete="new-password" maxLength={512}
          type="password"
          aria-label={t("exchanges.apiSecretLabel")}
          placeholder={editing ? t("exchanges.keepUnchanged") : t("exchanges.pasteSecret")}
          onChange={(e) => {
            draft.apiSecret = e.target.value;
          }}
        />
      </FG>
      {provider === "okx" && (
        <FG label={t("exchanges.passphrase")} full>
          <input type="password" autoComplete="new-password" maxLength={512} aria-label={t("exchanges.passphrase")}
            onChange={(e) => { draft.passphrase = e.target.value; }} />
        </FG>
      )}
      <FG label={t("exchanges.ipAllowlistOptional")} full>
        <input
          aria-label={t("exchanges.ipAllowlistOptional")} maxLength={255}
          defaultValue={draft.ipWhitelist}
          placeholder="10.0.0.0/24"
          onChange={(e) => {
            draft.ipWhitelist = e.target.value;
          }}
        />
      </FG>
    </div>
  );
}

/** 权限详情弹窗内容：挂载即拉取 getExchangePermissions。 */
function PermissionContent({ exchangeId }: { exchangeId: number }) {
  const t = useT();
  const { data, loading, error } = useApi<ExchangePermissionDetail>(() => getExchangePermissions(exchangeId), [exchangeId]);

  if (loading) return <div className="tiny muted">{t("common.loading")}</div>;
  if (error) return <div className="tiny neg">{error}</div>;
  if (!data) return <div className="tiny muted">{t("common.empty")}</div>;

  const ipText = data.ipWhitelist.length ? data.ipWhitelist.join(", ") : data.ipWhitelisted ? t("exchanges.checkIpOn") : t("exchanges.ipNone");
  return (
    <>
      <div className="kv">
        <span className="k">{t("exchanges.readBalance")}</span>
        <span className={`v ${data.canRead ? "pos" : "neg"}`}>{data.canRead ? t("exchanges.allow") : t("exchanges.disabled")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.spotFutures")}</span>
        <span className={`v ${data.canTrade ? "pos" : "neg"}`}>{data.canTrade ? t("exchanges.allow") : t("exchanges.disabled")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.withdraw")}</span>
        <span className={`v ${data.canWithdraw ? "neg" : "pos"}`}>{data.canWithdraw ? t("exchanges.allow") : t("exchanges.disabled")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.ipAllowlist")}</span>
        <span className="v mono">{ipText}</span>
      </div>
    </>
  );
}

/** 把单个 KPI 渲染为 metric 卡。 */
function KpiCard({ label, value, desc, order, color }: { label: string; value: ReactNode; desc: string; order: number; color?: string }) {
  return (
    <div className="panel metric" data-rise data-order={order}>
      <div className="m-k">{label}</div>
      <div className="m-v" style={color ? { color, fontSize: 22 } : undefined}>
        {value}
      </div>
      <div className="m-d">{desc}</div>
    </div>
  );
}

/** 列表聚合出 4 个 KPI 所需的派生值。 */
function deriveKpis(list: ExchangeAccount[]) {
  const connected = list.filter((ex) => ex.status === "connected");
  const totalBalance = list.length && list.every((ex) => ex.lastSyncedAt)
    ? list.reduce((sum, ex) => sum + ex.balanceUsdt, 0) : null;
  const anyWithdraw = list.some((ex) => ex.permission === "read_trade_withdraw");
  const lastSynced = list
    .map((ex) => ex.lastSyncedAt)
    .filter((v): v is string => !!v)
    .sort()
    .at(-1);
  const providerNames = connected.map((ex) => providerMeta(ex.provider).name);
  return { connectedCount: connected.length, totalBalance, anyWithdraw, lastSynced, providerNames };
}

/** 单张交易所账户卡。 */
function ExchangeCardView({
  ex,
  pending,
  defaultBusy,
  onAction,
  onEdit,
}: {
  ex: ExchangeAccount;
  pending?: string;
  defaultBusy: boolean;
  onAction: (ex: ExchangeAccount, action: string) => void;
  onEdit: (ex: ExchangeAccount) => void;
}) {
  const t = useT();
  const meta = providerMeta(ex.provider);
  return (
    <div className="panel card ex-card" data-rise data-order={3}>
      <div className="ex-head">
        <span className="ex-logo" style={{ background: meta.bg, color: meta.color }}>
          {meta.icon}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{ex.name}</div>
          <div className="tiny muted">
            {ex.isDefault ? `${t("exchanges.defaultTag")} · ` : ""}
            {ex.apiKeyMask}
          </div>
        </div>
        <Badge variant={STATUS_BADGE_VARIANT[ex.status]} height={24}>
          {t(STATUS_KEY[ex.status])}
        </Badge>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.permission")}</span>
        <span className="v">{t(ex.permissionLabel)}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.balance")}</span>
        <span className="v mono">{ex.lastSyncedAt ? ex.balanceLabel : "—"}</span>
      </div>
      <div
        style={{
          margin: "12px 0",
          padding: "12px 14px",
          border: "1px solid rgba(34,197,94,.2)",
          borderRadius: 10,
          background: "rgba(34,197,94,.04)",
        }}
      >
        {ex.status !== "connected" && <span className="tiny muted">{t("exchanges.unknown")}</span>}
        {ex.status === "connected" && ex.checks.map((c) => (
          <div className="ex-check" style={{ color: c.passed ? CHECK_PASS_COLOR : CHECK_WARN_COLOR }} key={c.key}>
            {checkIcon(c.passed)}
            {t(c.label)}
          </div>
        ))}
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.lastSync")}</span>
        <span className="v tiny muted">{ex.lastSyncedAt ? new Date(ex.lastSyncedAt).toLocaleString() : t("exchanges.neverSynced")}</span>
      </div>
      <fieldset className="ex-actions" disabled={!!pending} aria-busy={!!pending}>
        <button className="mini-btn" onClick={() => onAction(ex, "test")}>
          {t(pending === "test" ? "exchanges.testing" : "exchanges.actTest")}
        </button>
        <button className="mini-btn" onClick={() => onAction(ex, "sync")}>
          {t(pending === "sync" ? "exchanges.syncing" : "exchanges.actSync")}
        </button>
        <button className="mini-btn" onClick={() => onAction(ex, "perm")}>
          {t("exchanges.actPerm")}
        </button>
        <button className="mini-btn" onClick={() => onEdit(ex)}>
          {t("exchanges.actEdit")}
        </button>
        {!ex.isDefault && (
          <button className="mini-btn" disabled={defaultBusy} onClick={() => onAction(ex, "default")}>
            {t(pending === "default" ? "exchanges.setting" : "exchanges.actDefault")}
          </button>
        )}
        <button className="mini-btn no" onClick={() => onAction(ex, "delete")}>
          {t("common.delete")}
        </button>
      </fieldset>
    </div>
  );
}

export function ExchangeAccountsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();
  const [accounts, setAccounts] = useState<ExchangeAccount[] | null>(null);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState<Record<number, string>>({});
  const busy = useRef<Record<number, string>>({});
  const revision = useRef(0);
  const mounted = useRef(true);
  const list = accounts ?? [];
  const kpis = useMemo(() => deriveKpis(list), [list]);

  const reload = async () => {
    const version = ++revision.current;
    setError(false);
    try {
      const result = await listExchanges();
      if (version === revision.current) setAccounts(result);
    } catch {
      if (version === revision.current) setError(true);
    }
  };
  useEffect(() => {
    mounted.current = true;
    void reload();
    return () => { mounted.current = false; revision.current++; };
  }, []);

  const fail = (err: unknown) => {
    if (mounted.current) ui.toast(err instanceof Error ? err.message : t("exchanges.readFailure"), "danger");
  };
  const showConnection = (res: ExchangeConnectionTestResult) => {
    if (mounted.current) ui.toast(res.message, !res.ok ? "danger" : res.permissionSafe ? "ok" : "warn");
  };

  const openForm = (ex?: ExchangeAccount) => {
    const draft: ExchangeFormDraft = {
      provider: ex?.provider ?? "binance", name: ex?.name ?? "", apiKey: "", apiSecret: "",
      passphrase: "", ipWhitelist: ex?.ipWhitelist ?? "",
    };
    const submit = async (test: boolean) => {
      const { provider, apiKey, apiSecret, passphrase } = draft;
      const name = draft.name.trim();
      const replace = test || !ex || !!(apiKey || apiSecret || passphrase);
      if (!test && !name) {
        ui.toast(t("exchanges.accountNamePh"), "warn");
        return false;
      }
      if (replace && (!apiKey.trim() || !apiSecret.trim())) {
        ui.toast(t(ex ? "exchanges.pairRequired" : "exchanges.credentialsRequired"), "warn");
        return false;
      }
      if (replace && provider === "okx" && !passphrase.trim()) {
        ui.toast(t("exchanges.needsPhrase"), "warn");
        return false;
      }
      try {
        const auth = { apiKey, apiSecret, passphrase: passphrase || null };
        if (test) {
          showConnection(await testExchangeCredentials({ provider, ...auth }));
          return false;
        }
        const fields = { name, ipWhitelist: draft.ipWhitelist.trim() };
        const saved = ex
          ? await updateExchange(ex.id, { ...fields, ...(replace ? auth : {}) })
          : await createExchange({ ...fields, provider, ...auth });
        if (!mounted.current) return true;
        revision.current++;
        setAccounts((old) => ex ? old?.map((row) => row.id === ex.id ? saved : row) ?? null : [...(old ?? []), saved]);
        ui.toast(t(ex ? "exchanges.savedToast" : "exchanges.addedToast"), "ok");
        return true;
      } catch (err) {
        fail(err);
        return false;
      }
    };
    ui.modal({
      title: ex ? t("exchanges.editTitle") + " · " + ex.name : t("exchanges.addTitle"),
      subtitle: t(ex ? "exchanges.editSubtitle" : "exchanges.addSubtitle"),
      tone: "brand",
      size: "lg",
      content: <ExchangeFormContent draft={draft} editing={!!ex} />,
      buttons: [
        { label: t("common.cancel") },
        { label: t("exchanges.testConnection"), onClick: () => submit(true) },
        { label: t(ex ? "common.saveChanges" : "exchanges.addBtn"), primary: true, onClick: () => submit(false) },
      ],
    });
  };
  const openCreate = () => openForm();

  const run = async (ex: ExchangeAccount, action: string) => {
    if (busy.current[ex.id] || (action === "default" && Object.values(busy.current).includes("default"))) return;
    busy.current[ex.id] = action;
    setPending({ ...busy.current });
    try {
      if (action === "test") {
        const res = await testExchangeConnection(ex.id);
        if (!mounted.current) return;
        if (res.account) {
          revision.current++;
          setAccounts((rows) => rows?.map((r) => r.id === ex.id ? { ...res.account!, isDefault: r.isDefault } : r) ?? null);
        } else await reload();
        showConnection(res);
      } else if (action === "sync") {
        const result = await syncExchangeBalance(ex.id);
        if (!mounted.current) return;
        revision.current++;
        setAccounts((rows) => rows?.map((row) => row.id !== ex.id ? row : {
          ...row, lastSyncedAt: result.syncedAt, balanceUsdt: result.balanceUsdt,
          balanceLabel: result.balanceUsdt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " USDT",
        }) ?? null);
        ui.toast(ex.name + " · " + t("exchanges.balanceSynced"), "ok");
      } else if (action === "default") {
        const saved = await setDefaultExchange(ex.id);
        if (!mounted.current) return;
        revision.current++;
        setAccounts((rows) => rows?.map((r) => ({ ...r, isDefault: r.id === saved.id }))
          .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.id - b.id) ?? null);
        ui.toast(ex.name + " · " + t("exchanges.setDefaultToast"), "ok");
      }
    } catch (err) {
      fail(err);
      if (mounted.current) await reload();
    } finally {
      delete busy.current[ex.id];
      if (mounted.current) setPending({ ...busy.current });
    }
  };

  const onAction = (ex: ExchangeAccount, action: string) => {
    if (action === "perm") {
      ui.modal({
        title: `${ex.name} · ${t("exchanges.permDetails")}`,
        tone: "brand",
        content: <PermissionContent exchangeId={ex.id} />,
        buttons: [{ label: t("common.close"), primary: true }],
      });
    } else if (action === "delete") {
      ui.confirm({
        title: `${t("common.delete")} ${ex.name}？`,
        body: t("exchanges.deleteBody"),
        okText: t("common.delete"),
        danger: true,
        onConfirm: async () => {
          try {
            await deleteExchange(ex.id);
            if (!mounted.current) return;
            setAccounts((rows) => rows?.filter((r) => r.id !== ex.id) ?? null);
            await reload();
            if (mounted.current) ui.toast(ex.name + " · " + t("exchanges.deletedToast"), "ok");
          } catch (err) {
            fail(err);
            throw err;
          }
        },
      });
    } else void run(ex, action);
  };

  return (
    <>
      <Topbar
        title={t("exchanges.title")}
        subtitle={t("exchanges.subtitle")}
        right={
          <button className="btn btn-primary btn-sm" disabled={!accounts} onClick={openCreate}>
            {t("exchanges.add")}
          </button>
        }
      />
      <div className="content pg-exchanges" ref={contentRef}>
        {!accounts && !error && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && <div className="panel panel-pad neg" role="alert">{t("exchanges.readFailure")}{" "}
          <button className="mini-btn" onClick={reload}>{t("exchanges.retry")}</button></div>}
        {accounts && (
          <ExchangesBody list={list} kpis={kpis} t={t} onAction={onAction} onEdit={openForm} pending={pending} onCreate={openCreate} />
        )}
      </div>
    </>
  );
}

/** 列表主体：KPI + 卡片网格 + 风险声明（loading/error 之外才渲染）。 */
function ExchangesBody({
  list,
  pending,
  kpis,
  t,
  onAction,
  onEdit,
  onCreate,
}: {
  list: ExchangeAccount[];
  pending: Record<number, string>;
  kpis: ReturnType<typeof deriveKpis>;
  t: Translate;
  onAction: (ex: ExchangeAccount, action: string) => void;
  onEdit: (ex: ExchangeAccount) => void;
  onCreate: () => void;
}) {
  const verified = !!list.length && kpis.connectedCount === list.length;
  const lastSyncLabel = kpis.lastSynced ? new Date(kpis.lastSynced).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }) : "—";
  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <KpiCard
          label={t("exchanges.kpiConnected")}
          value={<CountUp value={kpis.connectedCount} />}
          desc={kpis.providerNames.join(" · ") || t("common.empty")}
          order={1}
        />
        <KpiCard
          label={t("exchanges.kpiTotalBalance")}
          value={kpis.totalBalance == null ? "—" : kpis.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          desc={t(kpis.totalBalance == null ? "exchanges.pendingSync" : "exchanges.kpiInUsdt")}
          order={1}
        />
        <KpiCard
          label={t("exchanges.kpiPermCheck")}
          value={kpis.anyWithdraw ? t("exchanges.kpiAtRisk") : verified ? t("exchanges.kpiSafe") : "—"}
          desc={kpis.anyWithdraw ? t("exchanges.kpiWithdrawOn") : t(verified ? "exchanges.kpiNoWithdraw" : "exchanges.unknown")}
          order={2}
          color={kpis.anyWithdraw ? "var(--warn)" : verified ? "var(--success)" : "var(--text)"}
        />
        <KpiCard
          label={t("exchanges.kpiLastSync")}
          value={lastSyncLabel}
          desc={kpis.lastSynced ? t("exchanges.kpiSyncedAt") : t("exchanges.neverSynced")}
          order={2}
          color="var(--text)"
        />
      </div>

      <div className="ex-grid">
        {list.length === 0 && (
          <div className="panel panel-pad muted" data-rise data-order={3} style={{ gridColumn: "1/-1", textAlign: "center" }}>
            {t("common.empty")}
          </div>
        )}
        {list.map((ex) => (
          <ExchangeCardView key={ex.id} ex={ex} pending={pending[ex.id]} defaultBusy={Object.values(pending).includes("default")} onAction={onAction} onEdit={onEdit} />
        ))}

        <button type="button" className="add-ex" data-rise data-order={3} onClick={onCreate}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "rgba(94,234,212,.1)",
              color: "var(--brand)",
              display: "grid",
              placeItems: "center",
              fontSize: 24,
            }}
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M12 4v16M4 12h16" /></svg>
          </div>
          <div style={{ fontWeight: 600 }}>{t("exchanges.addTitle")}</div>
          <div className="tiny muted" style={{ textAlign: "center", maxWidth: 200 }}>
            {t("exchanges.addCardHint")}
          </div>
        </button>
      </div>

      <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={4}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        <p className="risk-note">{t("exchanges.note")}</p>
      </div>
    </>
  );
}
