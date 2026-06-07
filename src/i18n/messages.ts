/* =========================================================================
   i18n 文案聚合：自动收集 src/i18n/locales/*.ts 的 dict={zh,en} 分片，
   合并为 { zh: {key: 中文}, en: {key: English} } 两份语言隔离的目录。
   新增页面只需在 locales/ 放一个 <ns>.ts（export const dict = {zh,en}），
   无需改本文件（Vite import.meta.glob 自动纳入）。见 [[i18n-architecture]]。
   ========================================================================= */
type Fragment = { dict?: { zh: Record<string, string>; en: Record<string, string> } };

const modules = import.meta.glob<Fragment>("./locales/*.ts", { eager: true });

const zh: Record<string, string> = {};
const en: Record<string, string> = {};

for (const mod of Object.values(modules)) {
  if (!mod.dict) continue;
  Object.assign(zh, mod.dict.zh);
  Object.assign(en, mod.dict.en);
}

export const MESSAGES: Record<"zh" | "en", Record<string, string>> = { zh, en };
