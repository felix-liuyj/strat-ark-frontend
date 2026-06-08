import { useRef, useState, type ReactNode } from "react";
import { FG } from "@/components/Field";
import { Switch } from "@/components/Switch";
import { useUI } from "@/ui/UIProvider";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import type { ConfigField } from "@/pages/engine-management/data";

const MASK = "***";

type ConfigMap = Record<string, unknown>;

/** 把后端 config 值转为输入框初始字符串；掩码占位（***）的密码字段初始留空。 */
function initialText(field: ConfigField, value: unknown): string {
  if (field.kind === "password") return "";
  if (value === undefined || value === null) return "";
  return String(value);
}

/** 草稿字段值 → 提交值（number 转数字，switch 用布尔，其余原样）。 */
function toPayloadValue(field: ConfigField, raw: unknown): unknown {
  if (field.kind === "switch") return Boolean(raw);
  if (field.kind === "number") {
    const num = Number(raw);
    return Number.isFinite(num) ? num : raw;
  }
  return raw;
}

/** 从草稿构建提交 config：密码字段为空或仍是掩码占位则不回传（保留已存凭证）。 */
function buildConfig(fields: ConfigField[], draft: ConfigMap): ConfigMap {
  const out: ConfigMap = {};
  for (const field of fields) {
    const raw = draft[field.key];
    if (field.kind === "password" && (raw === "" || raw === undefined || raw === MASK)) continue;
    out[field.key] = toPayloadValue(field, raw);
  }
  return out;
}

function FieldInput({ field, draft }: { field: ConfigField; draft: ConfigMap }) {
  const t = useT();
  const initial = draft[field.key];

  if (field.kind === "switch") {
    return (
      <FG label={t(field.labelKey)} full={field.full}>
        <Switch
          defaultOn={Boolean(initial)}
          onChange={(on) => {
            draft[field.key] = on;
          }}
        />
      </FG>
    );
  }
  if (field.kind === "select") {
    return (
      <FG label={t(field.labelKey)} full={field.full}>
        <select
          defaultValue={String(initial ?? field.options?.[0] ?? "")}
          onChange={(e) => {
            draft[field.key] = e.target.value;
          }}
        >
          {(field.options ?? []).map((opt) => (
            <option key={opt}>{opt}</option>
          ))}
        </select>
      </FG>
    );
  }
  const isPassword = field.kind === "password";
  return (
    <FG label={t(field.labelKey)} full={field.full}>
      <input
        type={isPassword ? "password" : field.kind === "number" ? "number" : undefined}
        defaultValue={initialText(field, initial)}
        placeholder={isPassword ? t("engine.keepUnchanged") : undefined}
        onChange={(e) => {
          draft[field.key] = e.target.value;
        }}
      />
    </FG>
  );
}

export interface ConfigFormProps {
  /** 拉取当前配置。 */
  load: () => Promise<ConfigMap>;
  /** 保存（已剔除掩码占位字段）。 */
  save: (config: ConfigMap) => Promise<unknown>;
  fields: ConfigField[];
  titleKey: string;
  /** 区块描述（可选）。 */
  descKey?: string;
  saveLabelKey: string;
  savedToastKey: string;
  /** 保存成功后回调（刷新监控等）。 */
  onSaved?: () => void;
  /** select 列右侧列数（form-grid 模板）。 */
  columns?: number;
  /** Save 按钮左侧附加动作（如测试连接）。 */
  extraActions?: ReactNode;
}

/** 通用引擎配置表单：挂载即拉取真实配置，字段绑定后端 config 键，保存调真实接口。 */
export function ConfigForm({ load, save, fields, titleKey, descKey, saveLabelKey, savedToastKey, onSaved, columns = 2, extraActions }: ConfigFormProps) {
  const ui = useUI();
  const t = useT();
  const draftRef = useRef<ConfigMap>({});
  const [saving, setSaving] = useState(false);
  const { data, loading, error } = useApi<ConfigMap>(() => load(), []);

  if (loading) return <div className="tiny muted">{t("common.loading")}</div>;
  if (error) return <div className="tiny neg">{error}</div>;
  if (!data) return <div className="tiny muted">{t("common.empty")}</div>;

  // 首次拿到数据时初始化草稿（以后续 onChange 持续写入）。
  if (Object.keys(draftRef.current).length === 0) draftRef.current = { ...data };
  const draft = draftRef.current;

  const onSave = () => {
    setSaving(true);
    save(buildConfig(fields, draft))
      .then(() => {
        ui.toast(t(savedToastKey), "ok");
        onSaved?.();
      })
      .catch((err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger"))
      .finally(() => setSaving(false));
  };

  return (
    <div className="panel card" style={{ marginBottom: 0 }}>
      <div className="card-head">
        <h3>{t(titleKey)}</h3>
        <span className="tiny muted">{t("engine.configReloadHint")}</span>
      </div>
      {descKey && (
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t(descKey)}
        </p>
      )}
      <div className="form-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {fields.map((field) => (
          <FieldInput key={field.key} field={field} draft={draft} />
        ))}
      </div>
      <div className="op-actions" style={{ marginTop: 16 }}>
        {extraActions}
        <button className="btn btn-primary btn-sm" disabled={saving} onClick={onSave}>
          {t(saveLabelKey)}
        </button>
      </div>
    </div>
  );
}
