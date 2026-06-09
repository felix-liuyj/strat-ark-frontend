import { getEngineConnection, getEngineDeployment, updateEngineConnection, updateEngineDeployment } from "@/api/engine";
import { ConfigForm } from "@/pages/engine-management/parts/ConfigForm";
import { TestConnectionButton } from "@/pages/engine-management/parts/ActionButtons";
import { TRADINGAGENTS_CONNECTION_FIELDS, TRADINGAGENTS_DEPLOYMENT_FIELDS } from "@/pages/engine-management/data";

const KIND = "tradingagents" as const;

/** TradingAgents · 连接设置（getEngineConnection / updateEngineConnection）。 */
export function TradingAgentsConnect({ onChanged }: { onChanged?: () => void }) {
  return (
    <ConfigForm
      load={() => getEngineConnection(KIND).then((res) => res.config)}
      save={(config) => updateEngineConnection(KIND, { config })}
      fields={TRADINGAGENTS_CONNECTION_FIELDS}
      titleKey="engine.serviceEndpoint"
      descKey="engine.taGatewayDesc"
      saveLabelKey="engine.saveConnection"
      savedToastKey="engine.connSavedToast"
      onSaved={onChanged}
      extraActions={<TestConnectionButton kind={KIND} labelKey="engine.testDeps" />}
    />
  );
}

/** TradingAgents · 编辑运行设置（getEngineDeployment / updateEngineDeployment）。 */
export function TradingAgentsConfig({ onChanged }: { onChanged?: () => void }) {
  return (
    <ConfigForm
      load={() => getEngineDeployment(KIND).then((res) => res.config)}
      save={(config) => updateEngineDeployment(KIND, { config })}
      fields={TRADINGAGENTS_DEPLOYMENT_FIELDS}
      titleKey="engine.serviceRuntime"
      saveLabelKey="common.saveConfig"
      savedToastKey="engine.configSavedToast"
      onSaved={onChanged}
    />
  );
}
