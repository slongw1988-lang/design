export type CreditMode = "直接使用" | "独立实现" | "代表性样张" | "轻量近似";

export type Credit = {
  name: string;
  repo: string;
  url: string;
  license: string;
  mode: CreditMode;
  note: string;
};

/** 工坊用到的 20 个上游。许可证以 GitHub 仓库标记为准。 */
export const credits: Credit[] = [
  {
    name: "UI Layouts",
    repo: "ui-layouts/uilayouts",
    url: "https://github.com/ui-layouts/uilayouts",
    license: "MIT",
    mode: "独立实现",
    note: "便当格、分屏、杂志、清单和首屏五块版式，入场动画用 Motion。没有复制它的组件源码。",
  },
  {
    name: "SmoothUI",
    repo: "educlopez/smoothui",
    url: "https://github.com/educlopez/smoothui",
    license: "MIT",
    mode: "独立实现",
    note: "弹簧按钮、胶囊切换和折叠高度。视觉跟工坊的纸色走，不引入那套组件库。",
  },
  {
    name: "Canvas UI",
    repo: "DavidHDev/canvas-ui",
    url: "https://github.com/DavidHDev/canvas-ui",
    license: "未标明 SPDX",
    mode: "独立实现",
    note: "一段 HTML 上面盖一层跟着指针走的 WebGL。上游许可证不清楚，所以没有引用它的源码。",
  },
  {
    name: "Motion Skills",
    repo: "iart-ai/motion-skills",
    url: "https://github.com/iart-ai/motion-skills",
    license: "MIT",
    mode: "代表性样张",
    note: "上游是大约 56 项、分布在 19 个包里的智能体技能，不是组件库。这里做了可交互的缓动、错峰、预备、跟随、动能字幕、图表、下三分和信息图。Remotion 成片、Manim 和口播不在这个页面里。",
  },
  {
    name: "Scroll Craft",
    repo: "nateherkai/scroll-craft",
    url: "https://github.com/nateherkai/scroll-craft",
    license: "MIT",
    mode: "独立实现",
    note: "粘性视口、滚动进度和章节交叉淡入。它本身是写作技能，工坊把效果做成了可滚动的一节。",
  },
  {
    name: "animate",
    repo: "cth9191/animate",
    url: "https://github.com/cth9191/animate",
    license: "MIT",
    mode: "代表性样张",
    note: "一块循环的程序化画布。上游还覆盖分镜、音乐节拍和短片导出，那些没有做进运行时。",
  },
  {
    name: "Maple Mono",
    repo: "subframe7536/maple-font",
    url: "https://github.com/subframe7536/maple-font",
    license: "OFL-1.1",
    mode: "直接使用",
    note: "通过 Fontsource CDN 加载拉丁子集。中文走系统黑体，仓库不提交字体文件。",
  },
  {
    name: "Mona Sans",
    repo: "github/mona-sans",
    url: "https://github.com/github/mona-sans",
    license: "OFL-1.1",
    mode: "直接使用",
    note: "可变字重，字体名保持 Mona Sans。同样从 CDN 加载，不把字库提交进仓库。",
  },
  {
    name: "Departure Mono",
    repo: "rektdeckard/departure-mono",
    url: "https://github.com/rektdeckard/departure-mono",
    license: "MIT（仓库）",
    mode: "直接使用",
    note: "像素等宽，只有 400。GitHub 仓库标记 MIT；Fontsource 发行注明 Helena Zhang。字体文件不进仓库。",
  },
  {
    name: "Spectral.js",
    repo: "rvanwijnen/spectral.js",
    url: "https://github.com/rvanwijnen/spectral.js",
    license: "MIT",
    mode: "直接使用",
    note: "依赖 spectral.js 3。黄和蓝按 Kubelka-Munk 混合会偏绿，旁边留了 RGB 插值做对照。",
  },
  {
    name: "Flexoki",
    repo: "kepano/flexoki",
    url: "https://github.com/kepano/flexoki",
    license: "MIT",
    mode: "直接使用",
    note: "整套色值按上游 CSS 写进工坊，纸色和墨色也是界面本身的底色。",
  },
  {
    name: "Pattern Craft",
    repo: "megh-bari/pattern-craft",
    url: "https://github.com/megh-bari/pattern-craft",
    license: "MIT",
    mode: "独立实现",
    note: "十种背景：圆点、网格、斜线、波浪、光斑、纸颗粒、条纹、十字、圆环、等距。样式是按这个能力重写的。",
  },
  {
    name: "Fluent Emoji",
    repo: "microsoft/fluentui-emoji",
    url: "https://github.com/microsoft/fluentui-emoji",
    license: "MIT",
    mode: "直接使用",
    note: "截图台运行时加载 6 枚 3D 贴纸。图片不提交进仓库，加载失败就改画色块。",
  },
  {
    name: "morphicons",
    repo: "guillermolg00/morphicons",
    url: "https://github.com/guillermolg00/morphicons",
    license: "MIT",
    mode: "直接使用",
    note: "依赖 morphicons，用弹簧在 Lucide 图标之间形变，也可以用手拖进度。",
  },
  {
    name: "ThreeUI",
    repo: "MengTo/threeui",
    url: "https://github.com/MengTo/threeui",
    license: "MIT",
    mode: "独立实现",
    note: "可旋转、可点选、可增减的 Three.js 舞台，旁边是体块和机位控件。",
  },
  {
    name: "CozyClay",
    repo: "HaD0Yun/CozyClay",
    url: "https://github.com/HaD0Yun/CozyClay",
    license: "AGPL-3.0",
    mode: "轻量近似",
    note: "只做了粘土质感、体块摆放和四档机位。没有使用它的源码，也没有角色绑定或视频模型交接。",
  },
  {
    name: "3DViz Pro Max",
    repo: "viettranx/3dviz-pro-max",
    url: "https://github.com/viettranx/3dviz-pro-max",
    license: "MIT",
    mode: "轻量近似",
    note: "提示里的形状词会变成球体、环、方块、圆柱、圆锥或晶体。上游上百条配方没有搬进来。",
  },
  {
    name: "Superdesign",
    repo: "superdesigndev/superdesign",
    url: "https://github.com/superdesigndev/superdesign",
    license: "未标明 SPDX",
    mode: "独立实现",
    note: "提示写成一句，本地确定性推演出版式规格，再画到画布上。不需要付费接口，也没有引用它的源码。",
  },
  {
    name: "App Store Screenshots",
    repo: "ParthJadhav/app-store-screenshots",
    url: "https://github.com/ParthJadhav/app-store-screenshots",
    license: "MIT",
    mode: "独立实现",
    note: "设备框里预览，导出 1290×2796 的 PNG。文案、对齐和贴纸可以改。",
  },
  {
    name: "Figma to Code",
    repo: "bernaferrari/FigmaToCode",
    url: "https://github.com/bernaferrari/FigmaToCode",
    license: "GPL-3.0",
    mode: "独立实现",
    note: "帧属性面板，以及当前版式的 HTML / Tailwind 导出。没有使用它的 GPL 源码，工坊自己的代码另行以 MIT 提供。",
  },
];
