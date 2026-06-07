import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT_DIR = process.cwd();
const SRC_DIR = path.join(ROOT_DIR, "src");
const LOCALE_DIR = path.join(SRC_DIR, "i18n", "locales");
const KEY_RE = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/;
const HAN_RE = /[\u3400-\u9fff]/;
const BRAND_TEXT = new Set(["策", "舟", "策舟"]);

function listFiles(dir, predicate) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...listFiles(fullPath, predicate));
    if (entry.isFile() && predicate(fullPath)) result.push(fullPath);
  }
  return result;
}

function sourceFile(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const kind = filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  return ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, kind);
}

function nameText(name) {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text;
  return "";
}

function unwrapExpression(node) {
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return unwrapExpression(node.expression);
  return node;
}

function findDictObject(source) {
  let dict = null;
  source.forEachChild(function visit(node) {
    if (ts.isVariableDeclaration(node) && nameText(node.name) === "dict") {
      const initializer = node.initializer && unwrapExpression(node.initializer);
      if (initializer && ts.isObjectLiteralExpression(initializer)) dict = initializer;
    }
    ts.forEachChild(node, visit);
  });
  return dict;
}

function objectProperty(object, propertyName) {
  for (const prop of object.properties) {
    if (ts.isPropertyAssignment(prop) && nameText(prop.name) === propertyName) return unwrapExpression(prop.initializer);
  }
  return null;
}

function objectKeys(object) {
  const keys = new Set();
  for (const prop of object.properties) {
    if (ts.isPropertyAssignment(prop)) keys.add(nameText(prop.name));
  }
  return keys;
}

function collectLocaleKeys() {
  const keys = { zh: new Set(), en: new Set() };
  const files = listFiles(LOCALE_DIR, (file) => file.endsWith(".ts"));
  for (const file of files) {
    const dict = findDictObject(sourceFile(file));
    const zh = dict && objectProperty(dict, "zh");
    const en = dict && objectProperty(dict, "en");
    if (!zh || !en || !ts.isObjectLiteralExpression(zh) || !ts.isObjectLiteralExpression(en)) {
      throw new Error(`${path.relative(ROOT_DIR, file)} missing dict.zh or dict.en object`);
    }
    objectKeys(zh).forEach((key) => keys.zh.add(key));
    objectKeys(en).forEach((key) => keys.en.add(key));
  }
  return keys;
}

function position(source, node) {
  const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  return `${path.relative(ROOT_DIR, source.fileName)}:${line}`;
}

function collectSourceIssues(localeKeys) {
  const issues = [];
  const namespaces = new Set([...localeKeys.zh].map((key) => key.split(".")[0]));
  const files = listFiles(SRC_DIR, (file) => /\.(ts|tsx)$/.test(file) && !file.startsWith(LOCALE_DIR));
  for (const file of files) scanSource(sourceFile(file), localeKeys, namespaces, issues);
  return issues;
}

function scanSource(source, localeKeys, namespaces, issues) {
  source.forEachChild(function visit(node) {
    if (isStaticString(node)) inspectLiteral(source, node.text, node, localeKeys, namespaces, issues);
    if (node.kind === ts.SyntaxKind.JsxText) inspectJsxText(source, node, issues);
    ts.forEachChild(node, visit);
  });
}

function isStaticString(node) {
  return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}

function inspectLiteral(source, value, node, localeKeys, namespaces, issues) {
  if (HAN_RE.test(value) && !BRAND_TEXT.has(value)) issues.push(`${position(source, node)} hardcoded zh: ${value}`);
  if (KEY_RE.test(value) && namespaces.has(value.split(".")[0]) && !localeKeys.zh.has(value)) {
    issues.push(`${position(source, node)} missing i18n key: ${value}`);
  }
}

function inspectJsxText(source, node, issues) {
  const value = node.getText(source).replace(/\s+/g, " ").trim();
  if (HAN_RE.test(value) && !BRAND_TEXT.has(value)) issues.push(`${position(source, node)} hardcoded zh: ${value}`);
}

function diff(left, right) {
  return [...left].filter((key) => !right.has(key)).sort();
}

function main() {
  const localeKeys = collectLocaleKeys();
  const issues = collectSourceIssues(localeKeys);
  diff(localeKeys.zh, localeKeys.en).forEach((key) => issues.push(`missing en key: ${key}`));
  diff(localeKeys.en, localeKeys.zh).forEach((key) => issues.push(`missing zh key: ${key}`));
  if (issues.length) throw new Error(`i18n check failed\n${issues.join("\n")}`);
  console.log(`i18n check passed (${localeKeys.zh.size} keys)`);
}

main();
