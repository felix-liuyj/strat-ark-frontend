import { Badge, type BadgeVariant } from "@/components/Badge";
import { SelectField, TextField } from "@/components/Field";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import type { ToastType } from "@/ui/icons";

export interface ExchangeRowProps {
  name: string;
  endpoint: string;
  permission?: string;
  latency: string;
  latencyWarn?: boolean;
  status: { variant: BadgeVariant; label: string };
  testToast: { msg: string; type?: ToastType };
}

/** 交易所连接表格行（设计稿 .tbl 行 + openExEdit 弹窗）。 */
export function ExchangeRow({ name, endpoint, permission = "读 / 交易", latency, latencyWarn, status, testToast }: ExchangeRowProps) {
  const ui = useUI();
  const t = useT();

  const openEdit = () => {
    ui.modal({
      title: `${name} · ${t("连接编辑")}`,
      subtitle: t("凭证加密存储，保存后即时生效"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label="REST Endpoint" value={endpoint} />
          <TextField password label="API Key" value="••••••••••••" />
          <TextField password label="API Secret" value="••••••••••••" />
          <SelectField label={t("权限 Permission")} options={[t("读 / 交易"), t("只读")]} />
          <TextField label={t("IP 白名单")} value="10.0.0.0/24" />
          <TextField label={t("请求超时 (s)")} value="10" />
        </div>
      ),
      buttons: [
        { label: t("取消") },
        {
          label: t("测试连接"),
          onClick: () => {
            ui.toast(`${name} ${t("连接正常 · 已校验权限")}`, "ok");
            return false;
          },
        },
        {
          label: t("保存"),
          primary: true,
          onClick: () => {
            ui.toast(`${name} ${t("连接已保存")}`, "ok");
          },
        },
      ],
    });
  };

  return (
    <tr className="row-hover">
      <td className="sym">{name}</td>
      <td className="mono tiny">{endpoint}</td>
      <td>
        <Badge variant="neutral" height={20}>
          {t(permission)}
        </Badge>
      </td>
      <td className="mono tiny" style={latencyWarn ? { color: "var(--warn)" } : undefined}>
        {latency}
      </td>
      <td>
        <Badge variant={status.variant} height={20}>
          {status.label}
        </Badge>
      </td>
      <td className="act-btns">
        <button className="mini-btn" onClick={openEdit}>
          {t("编辑")}
        </button>
        <button className="mini-btn" onClick={() => ui.toast(t(testToast.msg), testToast.type ?? "ok")}>
          {t("测试")}
        </button>
      </td>
    </tr>
  );
}
