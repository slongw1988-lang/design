/** 顺序与原片一致；星数是录制时的展示值，不请求实时接口。 */
export const categories = {
  Everything: "More screens.",
  UI: "More screens.",
  "3D": "Go deeper.",
  Motion: "Make it write itself.",
  Type: "Pick a new voice.",
  Color: "Steal from history.",
  Icons: "Make them move.",
  Ship: "Export it. Post it.",
};

export type Category = keyof typeof categories;

/** 从单一仓库地址派生署名和外链，避免各视图各存一份。 */
function project(category: Exclude<Category, "Everything">, name: string, path: string, stars: string, description: string, tags: string) {
  const [owner, slug] = path.split("/");
  return { category, name, path, owner, slug, stars, description, tags, url: `https://github.com/${path}` };
}

export const catalog = [
  project("UI", "Kokonut UI", "kokonut-labs/kokonutui", "2.5K", "100+ animated React components for AI apps.", "组件 智能"),
  project("UI", "UI Components", "starc007/ui-components", "2.2K", "Free animated components for web and native.", "组件 移动"),
  project("3D", "Matcaps", "nidorx/matcaps", "3.4K", "A huge library of matcap textures.", "三维 材质"),
  project("3D", "css-doodle", "css-doodle/css-doodle", "6.1K", "Generative art patterns from pure CSS.", "图案 绘画"),
  project("3D", "Map3D", "cartesiancs/map3d", "2.7K", "Generate 3D city maps with React Three Fiber.", "三维 地图 城市"),
  project("Motion", "Motion Anything", "nexu-io/motion-anything", "1.2K", "A chat-native agentic motion layer.", "动画 动效"),
  project("Motion", "Tegaki", "gkurt/tegaki", "3.5K", "Handwriting animation for any font.", "动画 手写 字体"),
  project("Type", "Recursive", "arrowtype/recursive", "3.9K", "A variable font that goes from mono to sans.", "字体 可变"),
  project("Type", "0xProto", "0xType/0xProto", "3K", "A high-legibility programming font.", "字体 编程"),
  project("Color", "pastel", "sharkdp/pastel", "6.7K", "Generate, mix and convert colors from the terminal.", "色彩 颜色 混色"),
  project("Color", "World Traditional Colors", "nevertoday/world-traditional-colors", "1.3K", "Traditional named colors from around the world.", "色彩 颜色 传统"),
  project("Icons", "Animated Icons", "pqoqubbw/icons", "8.4K", "Beautifully animated Lucide-style icons.", "动画 图标"),
  project("Icons", "itshover", "itshover/itshover", "2.7K", "Icons that animate on hover.", "悬停 图标"),
  project("Icons", "Meteocons", "basmilius/meteocons", "1.7K", "Hand-crafted animated weather icons.", "天气 图标"),
  project("Icons", "Lobe Icons", "lobehub/lobe-icons", "2.8K", "Every AI brand logo as ready components.", "品牌 图标"),
  project("Icons", "SVGL", "pheralb/svgl", "6.4K", "A beautiful library of SVG brand logos.", "品牌 图标"),
  project("Ship", "MapToPoster", "originalankur/maptoposter", "14.4K", "Turn any city into a minimalist map poster.", "地图 城市 海报"),
  project("Ship", "SnapDOM", "zumerlab/snapdom", "8.3K", "Capture any DOM node as a crisp image.", "截图 导出"),
  project("Ship", "Takumi", "kane50613/takumi", "3.3K", "JSX to OG images, fast.", "分享 卡片 导出"),
  project("Ship", "StyleSeed", "bitjaru/styleseed", "1.1K", "A design-method engine for Claude Code and Codex.", "设计 风格"),
].map((item, index) => ({ ...item, index, id: index + 21 }));

export type Project = (typeof catalog)[number];

/** 矢量稿可复用；地图入口只加载封面，打开预览时再请求高分辨率街道图。 */
export function artwork(project: Project, view: "cover" | "detail" = "cover") {
  const slug = project.slug.toLowerCase();
  const map = slug === "map3d" || slug === "maptoposter";
  const suffix = map ? (view === "detail" ? ".webp" : "-cover.webp") : ".svg";
  return `/previews/${slug}${suffix}`;
}

/** 匹配名称、简介、分类、中文别名、项目序号和仓库路径。 */
export function matches(item: Project, query: string) {
  const text = `${item.name} ${item.category} ${item.path} ${item.id} ${item.description} ${item.tags}`.toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word));
}
