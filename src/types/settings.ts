/** 设置域契约类型，对齐 responses/settings.py 与 forms/settings.py。 */

export type SettingsGroup = "general" | "llm" | "appearance" | "data";

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  enabled: boolean;
}

export interface SettingsOverview {
  general: Record<string, unknown>;
  llm: Record<string, unknown>;
  appearance: Record<string, unknown>;
  data: Record<string, unknown>;
  promptTemplates: PromptTemplate[];
}

export interface ConfigGroup {
  group: SettingsGroup;
  items: Record<string, unknown>;
}

export interface DataAction {
  action: string;
  target: string;
  message: string;
  downloadUrl: string | null;
}

export interface LlmConnectionTestPayload {
  provider: string;
  model: string;
  endpoint: string;
  apiKey?: string;
}

export interface LlmConnectionTestResult {
  ok: boolean;
  provider: string;
  model: string;
  latencyMs: number;
  message: string;
}

export interface UpdateConfigGroupPayload {
  group: SettingsGroup;
  items: Record<string, unknown>;
}

export interface PromptTemplatePayload {
  name: string;
  description?: string;
  content?: string;
  enabled?: boolean;
}

export interface ExportDataPayload {
  fmt?: string;
  scope?: string;
}

export interface ClearDataPayload {
  target: string;
}
