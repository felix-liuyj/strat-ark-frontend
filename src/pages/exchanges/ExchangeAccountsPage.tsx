import { useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { FG } from "@/components/Field";
import { EXCHANGES, type ExchangeCard } from "@/pages/exchanges/data";
import "@/pages/exchanges/exchanges.css";

/** 添加交易所弹窗内容（交易所选择 + API 凭证表单）。 */
function AddExchangeContent() {
  const t = useT();
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <FG label={t("exchanges.exchange")}>
        <select defaultValue="Binance Futures">
          <option>{t("exchanges.binanceFutures")}</option>
          <option>Bybit</option>
          <option>{t("exchanges.okxSoon")}</option>
        </select>
      </FG>
      <FG label={t("exchanges.accountName")}>
        <input placeholder={t("exchanges.accountNamePh")} />
      </FG>
      <FG label={t("exchanges.apiKeyLabel")}>
        <input type="password" placeholder={t("exchanges.pasteApiKey")} />
      </FG>
      <FG label={t("exchanges.apiSecretLabel")}>
        <input type="password" placeholder={t("exchanges.pasteSecret")} />
      </FG>
      <FG label={t("exchanges.ipAllowlistOptional")} full>
        <input placeholder="10.0.0.0/24" />
      </FG>
    </div>
  );
}

/** 查看权限弹窗内容。 */
function PermissionContent() {
  const t = useT();
  return (
    <>
      <div className="kv">
        <span className="k">{t("exchanges.readBalance")}</span>
        <span className="v pos">{t("exchanges.allow")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.spotFutures")}</span>
        <span className="v pos">{t("exchanges.allow")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.withdraw")}</span>
        <span className="v neg">{t("exchanges.disabled")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("exchanges.ipAllowlist")}</span>
        <span className="v mono">10.0.0.0/24</span>
      </div>
    </>
  );
}

export function ExchangeAccountsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();
  const [removed, setRemoved] = useState<Set<string>>(new Set());

  const openAddEx = () => {
    ui.modal({
      title: t("exchanges.addTitle"),
      subtitle: t("exchanges.addSubtitle"),
      tone: "brand",
      size: "lg",
      content: <AddExchangeContent />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("exchanges.testConnection"),
          onClick: () => {
            ui.toast(t("exchanges.connOkSafe"), "ok");
            return false;
          },
        },
        {
          label: t("exchanges.addBtn"),
          primary: true,
          onClick: () => {
            ui.toast(t("exchanges.addedToast"), "ok");
          },
        },
      ],
    });
  };

  const onAction = (ex: ExchangeCard, label: string) => {
    if (label === "common.delete") {
      ui.confirm({
        title: `${t("common.delete")} ${ex.name}？`,
        body: t("exchanges.deleteBody"),
        okText: t("common.delete"),
        danger: true,
        onConfirm: () => {
          setRemoved((prev) => new Set(prev).add(ex.id));
          ui.toast(`${ex.name} ${t("exchanges.deletedToast")}`, "danger");
        },
      });
    } else if (label === "exchanges.actTest") {
      ui.toast(`${ex.name} ${t("exchanges.connOkVerified")}`, "ok");
    } else if (label === "exchanges.actSync") {
      ui.toast(`${ex.name} ${t("exchanges.balanceSynced")}`, "ok");
    } else if (label === "exchanges.actDefault") {
      ui.toast(`${ex.name} ${t("exchanges.setDefaultToast")}`, "ok");
    } else if (label === "exchanges.actPerm") {
      ui.modal({
        title: `${ex.name} · ${t("exchanges.permDetails")}`,
        tone: "brand",
        content: <PermissionContent />,
        buttons: [{ label: t("common.close"), primary: true }],
      });
    }
  };

  return (
    <>
      <Topbar
        title={t("exchanges.title")}
        subtitle={t("exchanges.subtitle")}
        right={
          <button className="btn btn-primary btn-sm" onClick={openAddEx}>
            {t("exchanges.add")}
          </button>
        }
      />
      <div className="content pg-exchanges" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("exchanges.kpiConnected")}</div>
            <div className="m-v">
              <CountUp value={2} />
            </div>
            <div className="m-d">Binance · Bybit</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("exchanges.kpiTotalBalance")}</div>
            <div className="m-v">$20,140</div>
            <div className="m-d">{t("exchanges.kpiInUsdt")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("exchanges.kpiPermCheck")}</div>
            <div className="m-v" style={{ color: "var(--success)", fontSize: 22 }}>
              {t("exchanges.kpiSafe")}
            </div>
            <div className="m-d">{t("exchanges.kpiNoWithdraw")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("exchanges.kpiLastSync")}</div>
            <div className="m-v" style={{ fontSize: 22 }}>
              10:30
            </div>
            <div className="m-d">{t("exchanges.kpi2minAgo")}</div>
          </div>
        </div>

        <div className="ex-grid">
          {EXCHANGES.map((ex) => (
            <div
              className="panel card ex-card"
              data-rise
              data-order={3}
              key={ex.id}
              style={removed.has(ex.id) ? { opacity: 0.4 } : undefined}
            >
              <div className="ex-head">
                <span className="ex-logo" style={{ background: "rgba(245,158,11,.14)", color: "var(--warn)" }}>
                  {ex.logo}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{ex.name}</div>
                  <div className="tiny muted">{t(ex.sub)}</div>
                </div>
                <span className="badge badge-run" style={{ height: 24 }}>
                  <span className="dot" />
                  {t("exchanges.connected")}
                </span>
              </div>
              <div className="kv">
                <span className="k">{t("exchanges.permission")}</span>
                <span className="v">{t(ex.permission)}</span>
              </div>
              <div className="kv">
                <span className="k">{t("exchanges.balance")}</span>
                <span className="v mono">{ex.balance}</span>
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
                {ex.checks.map((c, i) => (
                  <div className="ex-check" style={{ color: c.color }} key={i}>
                    {c.icon}
                    {t(c.text)}
                  </div>
                ))}
              </div>
              <div className="kv">
                <span className="k">{t("exchanges.lastSync")}</span>
                <span className="v tiny muted">{ex.lastSync}</span>
              </div>
              <div className="ex-actions">
                {ex.actions.map((label) => (
                  <button
                    className={`mini-btn ${label === "common.delete" ? "no" : ""}`.trim()}
                    key={label}
                    onClick={() => onAction(ex, label)}
                  >
                    {t(label)}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* add */}
          <div className="add-ex" data-rise data-order={3} onClick={openAddEx}>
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
      </div>
    </>
  );
}
