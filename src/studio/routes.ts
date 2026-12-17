export const routeIds = [
  "studio",
  "layout",
  "type",
  "color",
  "pattern",
  "motion",
  "icons",
  "stage",
  "shots",
  "export",
  "credits",
] as const;

export type RouteId = (typeof routeIds)[number];

export const routeMeta: Record<RouteId, { label: string; title: string }> = {
  studio: { label: "工坊", title: "从一句话到一张可交付的帧" },
  layout: { label: "版式", title: "五块版式，和一组弹簧控件" },
  type: { label: "字体", title: "Mona、Maple、Departure" },
  color: { label: "色彩", title: "Flexoki 色票，和颜料混合" },
  pattern: { label: "图案", title: "十种能铺到画布上的背景" },
  motion: { label: "动效", title: "原理样张、滚动和程序动画" },
  icons: { label: "图标", title: "弹簧，把一个图标变成另一个" },
  stage: { label: "三维", title: "粘土舞台和机位" },
  shots: { label: "截图", title: "App Store 截图台" },
  export: { label: "导出", title: "帧属性，和 Tailwind" },
  credits: { label: "署名", title: "这 20 个来源各自做了什么" },
};

/** 从地址哈希读出当前分区，不认识的哈希回到工坊。 */
export function readRoute(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0] ?? "";
  return routeIds.includes(raw as RouteId) ? (raw as RouteId) : "studio";
}
