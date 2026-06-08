import { getEngineConnection, getEngineDeployment, updateEngineConnection, updateEngineDeployment } from "@/api/engine";
import { ConfigForm } from "@/pages/engine-management/parts/ConfigForm";
import { TestConnectionButton } from "@/pages/engine-management/parts/ActionButtons";
import { FREQTRADE_CONNECTION_FIELDS, FREQTRADE_DEPLOYMENT_FIELDS } from "@/pages/engine-management/data";

const KIND = "freqtrade" as const;

/** 部署 config 内若含 replicas，则同步到主记录 replicasDesired。 */
function deploymentReplicas(config: Record<string, unknown>): number | null {
  const value = Number(config.replicas);
  return Number.isFinite(value) ? value : null;
}

/** Freqtrade · 连接设置（getEngineConnection / updateEngineConnection）。 */
export function FreqtradeConnect({ onChanged }: { onChanged?: () => void }) {
  return (
    <ConfigForm
      load={() => getEngineConnection(KIND).then((res) => res.config)}
      save={(config) => updateEngineConnection(KIND, { config })}
      fields={FREQTRADE_CONNECTION_FIELDS}
      titleKey="engine.serviceEndpoint"
      descKey="engine.ftConnDesc"
      saveLabelKey="engine.saveConnection"
      savedToastKey="engine.connSavedToast"
      onSaved={onChanged}
      extraActions={<TestConnectionButton kind={KIND} labelKey="engine.testConnLabel" />}
    />
  );
}

/** Freqtrade · 编辑部署配置（getEngineDeployment / updateEngineDeployment）。 */
export function FreqtradeConfig({ onChanged }: { onChanged?: () => void }) {
  return (
    <ConfigForm
      load={() => getEngineDeployment(KIND).then((res) => res.config)}
      save={(config) => updateEngineDeployment(KIND, { config, replicasDesired: deploymentReplicas(config) })}
      fields={FREQTRADE_DEPLOYMENT_FIELDS}
      titleKey="engine.serviceRuntime"
      saveLabelKey="common.saveConfig"
      savedToastKey="engine.configSavedToast"
      onSaved={onChanged}
    />
  );
}
