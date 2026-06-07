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
export function ExchangeRow({ name, endpoint, permission = "engine.exReadTrade", latency, latencyWarn, status, testToast }: ExchangeRowProps) {
  const ui = useUI();
  const t = useT();

  const openEdit = () => {
    ui.modal({
      title: `${name} · ${t("engine.exConnEdit")}`,
      subtitle: t("engine.exConnEditSub"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <TextField full label={t("engine.restEndpoint")} value={endpoint} />
          <TextField password label={t("engine.apiKey")} value="••••••••••••" />
          <TextField password label={t("engine.apiSecret")} value="••••••••••••" />
          <SelectField label={t("engine.exPermission")} options={[t("engine.exReadTrade"), t("engine.exReadOnly")]} />
          <TextField label={t("engine.exIpAllowlist")} value="10.0.0.0/24" />
          <TextField label={t("engine.exReqTimeout")} value="10" />
        </div>
      ),
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("common.testConnection"),
          onClick: () => {
            ui.toast(`${name} ${t("engine.exConnVerified")}`, "ok");
            return false;
          },
        },
        {
          label: t("common.save"),
          primary: true,
          onClick: () => {
            ui.toast(`${name} ${t("engine.exConnSaved")}`, "ok");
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
          {t(status.label)}
        </Badge>
      </td>
      <td className="act-btns">
        <button className="mini-btn" onClick={openEdit}>
          {t("common.edit")}
        </button>
        <button className="mini-btn" onClick={() => ui.toast(t(testToast.msg), testToast.type ?? "ok")}>
          {t("engine.exTest")}
        </button>
      </td>
    </tr>
  );
}
