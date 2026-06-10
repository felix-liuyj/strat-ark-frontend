import { useMemo, useRef, type ReactNode } from "react";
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
  ExchangeCreatePayload,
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
  ipWhitelist: string;
}

/** 交易所表单弹窗内容（受控写入外部 draft）。编辑态下凭证留空表示不更新。 */
function ExchangeFormContent({ draft, editing }: { draft: ExchangeFormDraft; editing: boolean }) {
  const t = useT();
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <FG label={t("exchanges.exchange")}>
        <select
          defaultValue={draft.provider}
          disabled={editing}
          onChange={(e) => {
            draft.provider = e.target.value as ExchangeProvider;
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
          defaultValue={draft.name}
          placeholder={t("exchanges.accountNamePh")}
          onChange={(e) => {
            draft.name = e.target.value;
          }}
        />
      </FG>
      <FG label={editing ? t("exchanges.apiKeyEdit") : t("exchanges.apiKeyLabel")}>
        <input
          type="password"
          placeholder={editing ? t("exchanges.keepUnchanged") : t("exchanges.pasteApiKey")}
          onChange={(e) => {
            draft.apiKey = e.target.value;
          }}
        />
      </FG>
      <FG label={editing ? t("exchanges.apiSecretEdit") : t("exchanges.apiSecretLabel")}>
        <input
          type="password"
          placeholder={editing ? t("exchanges.keepUnchanged") : t("exchanges.pasteSecret")}
          onChange={(e) => {
            draft.apiSecret = e.target.value;
          }}
        />
      </FG>
      <FG label={t("exchanges.ipAllowlistOptional")} full>
        <input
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

  const ipText = data.ipWhitelist.length ? data.ipWhitelist.join(", ") : t("exchanges.ipNone");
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
  const totalBalance = list.reduce((sum, ex) => sum + ex.balanceUsdt, 0);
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
  onAction,
  onEdit,
}: {
  ex: ExchangeAccount;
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
        <span className="v">{ex.permissionLabel}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.balance")}</span>
        <span className="v mono">{ex.balanceLabel}</span>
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
        {ex.checks.map((c) => (
          <div className="ex-check" style={{ color: c.passed ? CHECK_PASS_COLOR : CHECK_WARN_COLOR }} key={c.key}>
            {checkIcon(c.passed)}
            {c.label}
          </div>
        ))}
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.lastSync")}</span>
        <span className="v tiny muted">{ex.lastSyncedAt ?? t("exchanges.neverSynced")}</span>
      </div>
      <div className="ex-actions">
        <button className="mini-btn" onClick={() => onAction(ex, "test")}>
          {t("exchanges.actTest")}
        </button>
        <button className="mini-btn" onClick={() => onAction(ex, "sync")}>
          {t("exchanges.actSync")}
        </button>
        <button className="mini-btn" onClick={() => onAction(ex, "perm")}>
          {t("exchanges.actPerm")}
        </button>
        <button className="mini-btn" onClick={() => onEdit(ex)}>
          {t("exchanges.actEdit")}
        </button>
        {!ex.isDefault && (
          <button className="mini-btn" onClick={() => onAction(ex, "default")}>
            {t("exchanges.actDefault")}
          </button>
        )}
        <button className="mini-btn no" onClick={() => onAction(ex, "delete")}>
          {t("common.delete")}
        </button>
      </div>
    </div>
  );
}

export function ExchangeAccountsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();
  const { data, loading, error, refetch } = useApi<ExchangeAccount[]>(() => listExchanges(), []);
  const list = data ?? [];
  const kpis = useMemo(() => deriveKpis(list), [list]);

  const fail = (err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger");

  /** 用当前草稿调测试连接接口（未保存凭证），保持弹窗打开。 */
  const testDraft = (draft: ExchangeFormDraft) => {
    if (!draft.apiKey || !draft.apiSecret) {
      ui.toast(t("exchanges.credentialsRequired"), "warn");
      return;
    }
    testExchangeCredentials({ provider: draft.provider, apiKey: draft.apiKey, apiSecret: draft.apiSecret })
      .then((res) => ui.toast(res.message || t("exchanges.connOkSafe"), res.ok ? "ok" : "danger"))
      .catch(fail);
  };

  const openCreate = () => {
    const draft: ExchangeFormDraft = { provider: "binance", name: "", apiKey: "", apiSecret: "", ipWhitelist: "" };
    ui.modal({
      title: t("exchanges.addTitle"),
      subtitle: t("exchanges.addSubtitle"),
      tone: "brand",
      size: "lg",
      content: <ExchangeFormContent draft={draft} editing={false} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("exchanges.testConnection"),
          onClick: () => {
            testDraft(draft);
            return false;
          },
        },
        {
          label: t("exchanges.addBtn"),
          primary: true,
          onClick: () => {
            if (!draft.name || !draft.apiKey || !draft.apiSecret) {
              ui.toast(t("exchanges.formRequired"), "warn");
              return false;
            }
            const payload: ExchangeCreatePayload = {
              name: draft.name,
              provider: draft.provider,
              apiKey: draft.apiKey,
              apiSecret: draft.apiSecret,
              ipWhitelist: draft.ipWhitelist || null,
            };
            createExchange(payload)
              .then(() => {
                ui.toast(t("exchanges.addedToast"), "ok");
                refetch();
              })
              .catch(fail);
          },
        },
      ],
    });
  };

  const openEdit = (ex: ExchangeAccount) => {
    const draft: ExchangeFormDraft = {
      provider: ex.provider,
      name: ex.name,
      apiKey: "",
      apiSecret: "",
      ipWhitelist: ex.ipWhitelist,
    };
    ui.modal({
      title: `${t("exchanges.editTitle")} · ${ex.name}`,
      subtitle: t("exchanges.editSubtitle"),
      tone: "brand",
      size: "lg",
      content: <ExchangeFormContent draft={draft} editing />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("common.saveChanges"),
          primary: true,
          onClick: () => {
            updateExchange(ex.id, {
              name: draft.name || null,
              apiKey: draft.apiKey || null,
              apiSecret: draft.apiSecret || null,
              ipWhitelist: draft.ipWhitelist || null,
            })
              .then(() => {
                ui.toast(t("exchanges.savedToast"), "ok");
                refetch();
              })
              .catch(fail);
          },
        },
      ],
    });
  };

  const onAction = (ex: ExchangeAccount, action: string) => {
    if (action === "test") {
      testExchangeConnection(ex.id)
        .then((res) => ui.toast(`${ex.name} · ${res.message || t("exchanges.connOkVerified")}`, res.ok ? "ok" : "danger"))
        .catch(fail);
    } else if (action === "sync") {
      syncExchangeBalance(ex.id)
        .then(() => {
          ui.toast(`${ex.name} ${t("exchanges.balanceSynced")}`, "ok");
          refetch();
        })
        .catch(fail);
    } else if (action === "default") {
      setDefaultExchange(ex.id)
        .then(() => {
          ui.toast(`${ex.name} ${t("exchanges.setDefaultToast")}`, "ok");
          refetch();
        })
        .catch(fail);
    } else if (action === "perm") {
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
        onConfirm: () => {
          deleteExchange(ex.id)
            .then(() => {
              ui.toast(`${ex.name} ${t("exchanges.deletedToast")}`, "danger");
              refetch();
            })
            .catch(fail);
        },
      });
    }
  };

  return (
    <>
      <Topbar
        title={t("exchanges.title")}
        subtitle={t("exchanges.subtitle")}
        right={
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            {t("exchanges.add")}
          </button>
        }
      />
      <div className="content pg-exchanges" ref={contentRef}>
        {loading && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}</div>}
        {!loading && !error && (
          <ExchangesBody list={list} kpis={kpis} t={t} onAction={onAction} onEdit={openEdit} onCreate={openCreate} />
        )}
      </div>
    </>
  );
}

/** 列表主体：KPI + 卡片网格 + 风险声明（loading/error 之外才渲染）。 */
function ExchangesBody({
  list,
  kpis,
  t,
  onAction,
  onEdit,
  onCreate,
}: {
  list: ExchangeAccount[];
  kpis: ReturnType<typeof deriveKpis>;
  t: Translate;
  onAction: (ex: ExchangeAccount, action: string) => void;
  onEdit: (ex: ExchangeAccount) => void;
  onCreate: () => void;
}) {
  const lastSyncLabel = kpis.lastSynced ? kpis.lastSynced.slice(11, 16) || kpis.lastSynced : "—";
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
          value={<CountUp value={Math.round(kpis.totalBalance)} comma pre="$" />}
          desc={t("exchanges.kpiInUsdt")}
          order={1}
        />
        <KpiCard
          label={t("exchanges.kpiPermCheck")}
          value={kpis.anyWithdraw ? t("exchanges.kpiAtRisk") : t("exchanges.kpiSafe")}
          desc={kpis.anyWithdraw ? t("exchanges.kpiWithdrawOn") : t("exchanges.kpiNoWithdraw")}
          order={2}
          color={kpis.anyWithdraw ? "var(--warn)" : "var(--success)"}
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
          <ExchangeCardView key={ex.id} ex={ex} onAction={onAction} onEdit={onEdit} />
        ))}

        <div className="add-ex" data-rise data-order={3} onClick={onCreate}>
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
            +
          </div>
          <div style={{ fontWeight: 600 }}>{t("exchanges.addTitle")}</div>
          <div className="tiny muted" style={{ textAlign: "center", maxWidth: 200 }}>
            {t("exchanges.addCardHint")}
          </div>
        </div>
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
