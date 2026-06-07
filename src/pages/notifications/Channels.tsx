import type { ReactNode } from "react";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Switch } from "@/components/Switch";
import { CHANNELS, type ChannelKind, type ChannelRow } from "@/pages/notifications/data";

/* 渠道图标（内嵌 SVG，按 kind 渲染）。 */
const CHANNEL_ICON: Record<ChannelKind, ReactNode> = {
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  telegram: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />,
  lark: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  discord: (
    <>
      <path d="M8.5 12h.01M15.5 12h.01" />
      <path d="M18 7a14 14 0 0 0-4-1l-.5 1a10 10 0 0 0-3 0L10 6a14 14 0 0 0-4 1C3.5 10 3 13.5 3 17a13 13 0 0 0 4 2l1-1.6" />
      <path d="M16 17.4 17 19a13 13 0 0 0 4-2c0-3.5-.5-7-3-10" />
    </>
  ),
  webhook: (
    <>
      <path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" />
      <path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" />
    </>
  ),
};

function GearIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9M4.6 9a1.7 1.7 0 0 0-.3-1.9" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}

/** 按渠道类型渲染匹配的配置表单。 */
function ChannelConfig({ kind, t }: { kind: ChannelKind; t: (s: string) => string }) {
  if (kind === "web") {
    return (
      <>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("桌面弹窗通知")}</div>
            <div className="sr-d">{t("浏览器桌面通知（需授权）")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("声音提醒")}</div>
            <div className="sr-d">{t("新通知播放提示音")}</div>
          </div>
          <Switch />
        </div>
        <div className="fg" style={{ marginTop: 4 }}>
          <label>{t("站内保留时长")}</label>
          <select>
            <option>{t("30 天")}</option>
            <option>{t("90 天")}</option>
            <option>{t("永久")}</option>
          </select>
        </div>
      </>
    );
  }
  if (kind === "email") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>{t("收件邮箱")}</label>
          <input defaultValue="alex@stratark.io" />
        </div>
        <div className="fg">
          <label>{t("发送频率")}</label>
          <select>
            <option>{t("实时")}</option>
            <option>{t("每日摘要")}</option>
            <option>{t("每周摘要")}</option>
          </select>
        </div>
        <div className="fg">
          <label>{t("摘要时间")}</label>
          <input defaultValue="09:00" />
        </div>
      </div>
    );
  }
  if (kind === "telegram") {
    return (
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="fg" style={{ gridColumn: "1/-1" }}>
          <label>Bot Token</label>
          <input type="password" defaultValue="bot••••••••:AA••••" />
        </div>
        <div className="fg">
          <label>Chat ID</label>
          <input defaultValue="@stratark_alex" />
        </div>
        <div className="fg">
          <label>{t("消息格式")}</label>
          <select>
            <option>{t("精简")}</option>
            <option>{t("详细")}</option>
          </select>
        </div>
      </div>
    );
  }
  if (kind === "lark") {
    return (
      <div className="form-grid">
        <div className="fg">
          <label>{t("群机器人 Webhook")}</label>
          <input defaultValue="https://open.feishu.cn/open-apis/bot/v2/hook/••••" />
        </div>
        <div className="fg">
          <label>{t("签名密钥")} Secret</label>
          <input type="password" defaultValue="••••••••" />
        </div>
      </div>
    );
  }
  if (kind === "discord") {
    return (
      <div className="form-grid">
        <div className="fg">
          <label>Webhook URL</label>
          <input defaultValue="https://discord.com/api/webhooks/••••" />
        </div>
        <div className="fg">
          <label>{t("用户名覆盖")}</label>
          <input defaultValue="StratArk" />
        </div>
      </div>
    );
  }
  return (
    <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("回调地址")} URL</label>
        <input defaultValue="https://api.example.com/hooks/stratark" />
      </div>
      <div className="fg">
        <label>{t("请求方法")}</label>
        <select>
          <option>POST</option>
          <option>PUT</option>
        </select>
      </div>
      <div className="fg">
        <label>{t("内容类型")}</label>
        <select>
          <option>application/json</option>
          <option>application/x-www-form-urlencoded</option>
        </select>
      </div>
      <div className="fg" style={{ gridColumn: "1/-1" }}>
        <label>{t("签名密钥")} Secret</label>
        <input type="password" defaultValue="whsec_••••••••" />
      </div>
    </div>
  );
}

/** 通知渠道卡：每行 hover 显示设置按钮，点击打开该渠道类型的专属配置弹窗。 */
export function ChannelsCard() {
  const ui = useUI();
  const t = useT();

  const openConfig = (c: ChannelRow) => {
    ui.modal({
      title: `${t(c.name)} · ${t("渠道配置")}`,
      subtitle: t("该渠道的专属配置，保存后即时生效"),
      tone: "brand",
      content: <ChannelConfig kind={c.kind} t={t} />,
      buttons: [
        { label: t("取消") },
        {
          label: t("发送测试"),
          onClick: () => {
            ui.toast(`${t(c.name)} · ${t("测试通知已发送")}`, "ok");
            return false;
          },
        },
        {
          label: t("保存渠道"),
          primary: true,
          onClick: () => ui.toast(`${t(c.name)} · ${t("配置已保存")}`, "ok"),
        },
      ],
    });
  };

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("通知渠道")} · Channels</h3>
      </div>
      {CHANNELS.map((c) => (
        <div className="ch" key={c.kind}>
          <span className="ch-ic">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
              {CHANNEL_ICON[c.kind]}
            </svg>
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="ch-n">{t(c.name)}</div>
            <div className="ch-s">{t(c.sub)}</div>
          </div>
          <button className="ch-set" onClick={() => openConfig(c)} aria-label={`${t(c.name)} ${t("渠道配置")}`} title={t("渠道配置")}>
            <GearIcon />
          </button>
          <Switch defaultOn={c.on} aria-label={t(c.name)} />
        </div>
      ))}
    </div>
  );
}
