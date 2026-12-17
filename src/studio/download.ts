/** 触发一次本地下载，并立刻收回对象 URL。 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** 下载一段文本。导出 HTML 和复制失败时的退路都走这里。 */
export function downloadText(text: string, filename: string, type = "text/html"): void {
  downloadBlob(new Blob([text], { type }), filename);
}

/** 优先用剪贴板，失败时返回 false，让界面改成下载。 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
