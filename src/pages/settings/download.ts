/** 仅处理设置接口签发的内联 CSV 或 JSON，拒绝任意跳转及空文件。 */
export function downloadExport(url: string | null, format: "csv" | "json"): boolean {
  const match = url?.match(/^data:(text\/csv|application\/json);name=(stratark-all-\d{14}\.(csv|json));base64,([A-Za-z0-9+/]+=*)$/);
  const mime = format === "csv" ? "text/csv" : "application/json";
  if (!match || match[1] !== mime || match[3] !== format) return false;
  try {
    const file = Uint8Array.from(atob(match[4]), (char) => char.charCodeAt(0));
    if (!file.length) return false;
    if (format === "json" && !Array.isArray(JSON.parse(new TextDecoder().decode(file)))) return false;
    const parts = format === "csv" ? ["\uFEFF", file] : [file];
    const href = URL.createObjectURL(new Blob(parts, { type: mime + ";charset=utf-8" }));
    const link = document.createElement("a");
    link.href = href;
    link.download = match[2];
    document.body.appendChild(link);
    try {
      link.click();
      return true;
    } finally {
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(href), 30000);
    }
  } catch {
    return false;
  }
}
