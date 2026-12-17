import { fontFaces } from "./fonts";
import type { StudioSpec } from "./types";
import { layoutLabel, patternLabel } from "./types";

/** 导出文本时转义 HTML，避免提示词把结构弄破。 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[character] ?? character;
  });
}

/** 给导出面板看的帧属性，对应设计工具里的自动布局检查器。 */
export function describeFrame(spec: StudioSpec): Array<{ label: string; value: string }> {
  const direction =
    spec.layout === "split" || spec.layout === "editorial"
      ? "宽屏横向，窄屏改成纵向"
      : spec.layout === "stack"
        ? "纵向，间距 12"
        : spec.layout === "hero"
          ? "纵向，内容居中"
          : "四列网格，窄屏单列";
  return [
    { label: "帧", value: spec.productName },
    { label: "版式", value: layoutLabel[spec.layout] },
    { label: "方向", value: direction },
    { label: "填充", value: spec.paper },
    { label: "主色", value: spec.accent },
    { label: "图案", value: patternLabel[spec.pattern] },
    { label: "字体", value: `${fontFaces[spec.font].label} ${spec.fontWeight}` },
    { label: "子项", value: `眉题、标题、副题、${spec.points.length} 个要点` },
  ];
}

/** 把当前帧写成一段可粘贴的 HTML，颜色用行内样式保住 Flexoki 色值。 */
export function buildSnippet(spec: StudioSpec): string {
  const font = fontFaces[spec.font].canvas;
  const shell = `style="background:${spec.paper};color:${spec.ink};font-family:'${font}',sans-serif;font-weight:${spec.fontWeight}"`;
  const points = spec.points
    .map(
      (point, index) =>
        `    <li class="rounded-2xl border border-black/10 px-4 py-3">${index + 1}. ${escapeHtml(point)}</li>`,
    )
    .join("\n");
  if (spec.layout === "split") {
    return `<section class="grid min-h-[480px] md:grid-cols-2" ${shell}>
  <div class="p-8">
    <p class="text-xs tracking-[0.2em]">${escapeHtml(spec.eyebrow)}</p>
    <h2 class="mt-4 text-4xl leading-tight">${escapeHtml(spec.headline)}</h2>
    <p class="mt-4 text-sm leading-6 opacity-70">${escapeHtml(spec.subhead)}</p>
  </div>
  <div class="flex flex-col justify-between p-8" style="background:${spec.accent};color:${spec.dark ? spec.ink : "#100F0F"}">
    <p class="text-5xl font-semibold">${spec.stat}</p>
    <ul class="space-y-3 text-sm">\n${points}\n    </ul>
  </div>
</section>`;
  }
  if (spec.layout === "stack") {
    return `<section class="mx-auto max-w-xl p-8" ${shell}>
  <p class="text-xs tracking-[0.2em]">${escapeHtml(spec.eyebrow)}</p>
  <h2 class="mt-4 text-4xl">${escapeHtml(spec.headline)}</h2>
  <ol class="mt-6 space-y-3">\n${points}\n  </ol>
</section>`;
  }
  if (spec.layout === "editorial") {
    return `<article class="p-8" ${shell}>
  <p class="text-xs tracking-[0.2em]">${escapeHtml(spec.eyebrow)}</p>
  <h2 class="mt-6 max-w-3xl text-5xl leading-none">${escapeHtml(spec.headline)}</h2>
  <div class="mt-8 grid gap-8 border-t border-black/10 pt-6 md:grid-cols-2">
    <p class="text-sm leading-7">${escapeHtml(spec.subhead)}</p>
    <ol class="space-y-3 text-sm">\n${points}\n    </ol>
  </div>
</article>`;
  }
  if (spec.layout === "hero") {
    return `<section class="px-8 py-16 text-center" ${shell}>
  <p class="text-xs tracking-[0.2em]">${escapeHtml(spec.eyebrow)}</p>
  <h2 class="mx-auto mt-4 max-w-3xl text-5xl leading-tight">${escapeHtml(spec.headline)}</h2>
  <p class="mx-auto mt-4 max-w-xl text-sm leading-6 opacity-70">${escapeHtml(spec.subhead)}</p>
  <a class="mt-8 inline-flex rounded-full px-5 py-3 text-sm" style="background:${spec.accent};color:#100F0F">${escapeHtml(spec.cta)}</a>
</section>`;
  }
  return `<section class="grid gap-3 p-4 md:grid-cols-4" ${shell}>
  <div class="rounded-3xl p-6 md:col-span-2" style="background:${spec.dark ? "#282726" : "#FFFCF0"}">
    <p class="text-xs tracking-[0.2em]">${escapeHtml(spec.eyebrow)}</p>
    <h2 class="mt-3 text-4xl leading-tight">${escapeHtml(spec.headline)}</h2>
    <p class="mt-3 text-sm leading-6 opacity-70">${escapeHtml(spec.subhead)}</p>
  </div>
  <div class="rounded-3xl p-4" style="background:${spec.accent}">
    <p class="text-4xl font-semibold">${spec.stat}</p>
    <p class="text-sm">${escapeHtml(spec.statLabel)}</p>
  </div>
  <ul class="contents">\n${points}\n  </ul>
</section>`;
}

/** 包一层能直接打开的文档。Tailwind 用 CDN，只为预览这段导出。 */
export function buildDocument(spec: StudioSpec): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(spec.productName)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen antialiased">
  <!-- 设计工坊导出。色值来自 Flexoki（MIT）。字体需按各自许可证自行引入：${fontFaces[spec.font].label}。 -->
  ${buildSnippet(spec)}
</body>
</html>
`;
}
