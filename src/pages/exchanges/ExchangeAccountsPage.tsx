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
      <FG label={t("交易所")}>
        <select defaultValue="Binance Futures">
          <option>Binance Futures</option>
          <option>Bybit</option>
          <option>{t("OKX（即将开放）")}</option>
        </select>
      </FG>
      <FG label={t("账户名称")}>
        <input placeholder={t("例如 主账户")} />
      </FG>
      <FG label="API Key">
        <input type="password" placeholder={t("粘贴 API Key")} />
      </FG>
      <FG label="API Secret">
        <input type="password" placeholder={t("粘贴 Secret")} />
      </FG>
      <FG label={t("IP 白名单（可选）")} full>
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
        <span className="k">{t("读取余额")}</span>
        <span className="v pos">{t("允许")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("现货 / 合约交易")}</span>
        <span className="v pos">{t("允许")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("提现 Withdraw")}</span>
        <span className="v neg">{t("已禁用")}</span>
      </div>
      <div className="kv">
        <span className="k">{t("IP 白名单")}</span>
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
      title: t("添加交易所"),
      subtitle: t("API Key 加密存储 · 建议关闭提现权限并启用 IP 白名单"),
      tone: "brand",
      size: "lg",
      content: <AddExchangeContent />,
      buttons: [
        { label: t("取消") },
        {
          label: t("连接测试"),
          onClick: () => {
            ui.toast(t("连接正常 · 权限安全"), "ok");
            return false;
          },
        },
        {
          label: t("添加"),
          primary: true,
          onClick: () => {
            ui.toast(t("交易所已添加"), "ok");
          },
        },
      ],
    });
  };

  const onAction = (ex: ExchangeCard, label: string) => {
    if (label === "删除") {
      ui.confirm({
        title: `${t("删除")} ${ex.name}？`,
        body: t("将移除该交易所连接与已加密的 API Key，使用它的机器人将无法继续交易。"),
        okText: t("删除"),
        danger: true,
        onConfirm: () => {
          setRemoved((prev) => new Set(prev).add(ex.id));
          ui.toast(`${ex.name} ${t("已删除")}`, "danger");
        },
      });
    } else if (label === "连接测试") {
      ui.toast(`${ex.name} ${t("连接正常 · 权限已校验")}`, "ok");
    } else if (label === "同步余额") {
      ui.toast(`${ex.name} ${t("余额已同步")}`, "ok");
    } else if (label === "设为默认") {
      ui.toast(`${ex.name} ${t("已设为默认交易所")}`, "ok");
    } else if (label === "查看权限") {
      ui.modal({
        title: `${ex.name} · ${t("权限详情")}`,
        tone: "brand",
        content: <PermissionContent />,
        buttons: [{ label: t("关闭"), primary: true }],
      });
    }
  };

  return (
    <>
      <Topbar
        title={t("Exchange Accounts")}
        subtitle={t("交易所 API Key 管理 · 加密存储、权限检测")}
        right={
          <button className="btn btn-primary btn-sm" onClick={openAddEx}>
            {t("+ 添加交易所")}
          </button>
        }
      />
      <div className="content pg-exchanges" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("已连接交易所")}</div>
            <div className="m-v">
              <CountUp value={2} />
            </div>
            <div className="m-d">Binance · Bybit</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">{t("总余额 · Total")}</div>
            <div className="m-v">$20,140</div>
            <div className="m-d">{t("折合 USDT")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("权限检查")}</div>
            <div className="m-v" style={{ color: "var(--success)", fontSize: 22 }}>
              {t("安全")}
            </div>
            <div className="m-d">{t("均未开启提现")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">{t("最近同步")}</div>
            <div className="m-v" style={{ fontSize: 22 }}>
              10:30
            </div>
            <div className="m-d">{t("2 分钟前")}</div>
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
                  {t("已连接")}
                </span>
              </div>
              <div className="kv">
                <span className="k">{t("权限")}</span>
                <span className="v">{t(ex.permission)}</span>
              </div>
              <div className="kv">
                <span className="k">{t("余额")}</span>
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
                <span className="k">{t("最近同步")}</span>
                <span className="v tiny muted">{ex.lastSync}</span>
              </div>
              <div className="ex-actions">
                {ex.actions.map((label) => (
                  <button
                    className={`mini-btn ${label === "删除" ? "no" : ""}`.trim()}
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
            <div style={{ fontWeight: 600 }}>{t("添加交易所")}</div>
            <div className="tiny muted" style={{ textAlign: "center", maxWidth: 200 }}>
              {t("支持 Binance / Bybit，OKX 即将开放。API Key 加密存储。")}
            </div>
          </div>
        </div>

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={4}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("API Key 加密存储且不明文显示。强烈建议关闭提现权限、开启 IP 白名单并仅授予交易权限。检测到提现权限开启时，平台将阻止启用实盘。")}
          </p>
        </div>
      </div>
    </>
  );
}
