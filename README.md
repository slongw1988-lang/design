# Astra 6.3 design studio · 设计工坊

默认入口复现 [@0xclayo 第二辑视频](https://x.com/0xclayo/status/2132607885041426920) 中的第 21–40 号项目。卡片、搜索、时间线、终端和总览均为前端组件，没有嵌入原视频。原中文工坊保留在 [#/studio](http://localhost:5173/#/studio)，可从左上角「DESIGN STUDIO」或总览下方黑色流程条进入，原有各分区链接仍有效。

## 体验第二辑

- 点标题旁的星芒或下方「BROWSE · INSTALL · PROMPT · SHIP」，按原片顺序演示翻卡、地图调参和总览。页面空白处按空格也可播放；点击、滚动或按键可接管。
- 在卡片上滚轮、左右拖动、点侧卡，或按 `←` `→` 选项目。底部分类跳到对应区段，重复点击可轮换；「The stack」和「Everything」切换卡片栈与总览。右侧「Open ↗」指向项目仓库。
- `⌘K`（Windows/Linux：`Ctrl+K`）搜索项目名、分类、仓库、编号或中文关键词。回车打开首个匹配项，`Esc` 关闭预览或清除搜索。
- 打开第 25 张 Map3D：点击预览暂停或继续，拖动分轨时间线定位，调节 Height、Fog、Glow 观察取景、雾感和色彩变化。窄屏下详情移到卡片下方，分类栏可横向滑动，主区可单独滚动。系统减少动效模式默认显示静帧。

### 宽屏布局

窗口宽度至少 864px 且宽高比达到 1.2 时，标题合为一行，主卡与详情卡等高。布局按窗口高度确定整体缩放，再按剩余宽度分配一张主卡与四张侧卡；翻到末尾时，侧卡自动向左补位。超宽屏限制内容最大宽度，避免卡片间距过大。

总览保留 5×4 排列，空间充足时封面与文字左右排布。横屏预览把参数和终端移到画面右侧，为地图与时间线留出更多高度。新增项目时建议同时检查长标题、最后一张卡片和竖横屏切换。

### 高清预览

入口卡片、总览和详情均从 `public/previews/` 加载独立样张，不再放大视频里的缩略图。详情右上角的「Full size ↗」可在新标签页打开无滤镜、无遮挡的原图。样张按参考画面重新绘制，不是上游网站的实时截图。

- 18 项采用 SVG，包含按 [Simple Icons](https://simpleicons.org/)（CC0）和 [Lucide](https://lucide.dev/)（ISC/MIT，许可随图附带）制作的图标示例。品牌标识归各自权利人所有。字样示例使用 Recursive、0xProto 和 Parisienne（SIL OFL）转曲。
- Map3D 和 MapToPoster 使用 [美国人口普查局 2025 TIGER/Line](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html) 的道路和水域数据重新绘制。入口使用 1600×1000 WebP，打开详情才加载 4096×2560 或 3000×1875 的版本。
- 新增样张优先用矢量图，以仓库名小写命名。位图需在 `artwork()` 中区分入口和详情资源，建议在手机和高像素密度屏幕上检查细字、图标、主体裁切和推镜终帧。

**实现边界**：这是本地产品演示。参考片的命令示例是东京，画面实际为纽约曼哈顿。预览使用本地图像做推镜与滤色，终端勾选和星数按分镜显示，不连接 Codex、不运行上游仓库、不生成真实三维城市或导出 MP4。

## 第一辑 · 原设计工坊

从一个提示出发，在同一张画布上走完版式、字体、色彩、图案、图标、动效、三维、截图和代码导出。界面是简体中文。生成在本地完成，不需要模型密钥。

这是按 [@0xclayo 那组「把智能体变成设计工作室」的 20 个仓库](https://github.com/ui-layouts/uilayouts) 做的一个能跑的工坊，不是链接清单。能以库的形式接进来的已经接进来；技能仓库和许可证不允许直接搬源码的，按同样的能力重写，并在应用内「署名」页写明。

## 运行

需要 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

浏览器打开 <http://localhost:5173>。

```bash
npm run build
npm run preview
```

`build` 会先做类型检查，再打包到 `dist/`。

第二辑使用本地打包字体及 SVG、WebP 样张。原工坊的字体和 Fluent 贴纸从 CDN 加载，断网时退回系统字体和色块。

运行浏览器回归：`npx playwright install chromium` 后执行 `npm test`；已安装 Chrome 的 Mac 可直接执行 `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm test`。覆盖翻卡、时间线、参数调节、搜索、工坊切换、手机布局及减少动效，并在 1280×720、1440×900、1920×1080、2560×1080、3440×1440 间切换，检查卡片没有遮挡及网格末项可见。

## 使用原设计工坊

1. 在顶部写下设计提示，或点一条示例。按「生成方案」（Mac 上也可以 `⌘Enter`）。
2. 画布会换成一套稳定的方案：同一句话每次结果相同。
3. 右侧可以改版式、字体（Mona Sans / Maple Mono / Departure Mono）、字重、Flexoki 颜料、光谱混合、图案、入场和图标。
4. 继续往下是滚动章节、WebGL 罩层、程序动画、粘土舞台和 App Store 截图。
5. 「导出」里可以复制 Tailwind 片段，或下载一份能直接打开的 HTML。

侧边栏进入各分区：版式、字体、色彩、图案、动效、图标、三维、截图、导出、署名。

## 这 20 个来源落在哪里

| 来源 | 在工坊里 |
| --- | --- |
| [UI Layouts](https://github.com/ui-layouts/uilayouts) | 便当格、分屏、杂志、清单、首屏 |
| [SmoothUI](https://github.com/educlopez/smoothui) | 弹簧按钮、胶囊、折叠 |
| [Canvas UI](https://github.com/DavidHDev/canvas-ui) | HTML 上的 WebGL 罩层，跟指针走 |
| [Motion Skills](https://github.com/iart-ai/motion-skills) | 17 个可交互样张（原理、动能字幕、图表、下三分、信息图、走马灯） |
| [Scroll Craft](https://github.com/nateherkai/scroll-craft) | 粘性滚动章节 |
| [animate](https://github.com/cth9191/animate) | 程序化谐波画布 |
| [Maple Mono](https://github.com/subframe7536/maple-font) | CDN，拉丁子集 |
| [Mona Sans](https://github.com/github/mona-sans) | CDN，可变字重 |
| [Departure Mono](https://github.com/rektdeckard/departure-mono) | CDN，400 |
| [Spectral.js](https://github.com/rvanwijnen/spectral.js) | 直接依赖，颜料混合 |
| [Flexoki](https://github.com/kepano/flexoki) | 整套色值，也是界面底色 |
| [Pattern Craft](https://github.com/megh-bari/pattern-craft) | 十种 CSS 背景 |
| [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) | 运行时 6 枚 3D 贴纸 |
| [morphicons](https://github.com/guillermolg00/morphicons) | 直接依赖，弹簧形变 |
| [ThreeUI](https://github.com/MengTo/threeui) | 可旋转、可点选的三维舞台 |
| [CozyClay](https://github.com/HaD0Yun/CozyClay) | 粘土质感和四档机位 |
| [3DViz Pro Max](https://github.com/viettranx/3dviz-pro-max) | 提示里的形状词变成体块 |
| [Superdesign](https://github.com/superdesigndev/superdesign) | 本地确定性推演，提示变成版式规格 |
| [App Store Screenshots](https://github.com/ParthJadhav/app-store-screenshots) | 设备框预览，导出 1290×2796 PNG |
| [Figma to Code](https://github.com/bernaferrari/FigmaToCode) | 帧属性，以及 HTML / Tailwind 导出 |

## 实现和近似

直接使用的库：Spectral.js、morphicons、Flexoki 色值、三套字体和 6 枚 Fluent 贴纸。

按能力重写、没有复制源码的：版式块、弹簧控件、WebGL 罩层、滚动章节、图案、截图台、代码导出、本地推演。

只做了代表性或轻量版本的：

- Motion Skills 上游约 56 项技能、19 个包，多数是 Remotion、Manim、口播和短视频流程。工坊做了能在页面里播放的样张，没有成片流水线。
- animate 的分镜、音乐节拍和短片导出没有做，留下一块循环的程序化画布。
- CozyClay 是 AGPL。这里只有粘土舞台和机位，没有使用它的源码，也没有角色或视频交接。
- 3DViz Pro Max 的上百条配方没有搬进来。提示里的「球、环、方块、杯、锥、晶体」会换掉默认静物。
- Figma to Code 是 GPL。导出器是独立写的，所以本仓库自己的代码以 MIT 提供。
- Canvas UI 和 Superdesign 的仓库没有标明 SPDX，因此没有引用它们的源码。

## 许可证

本仓库原创代码见 [LICENSE](LICENSE)（MIT）。

第二辑的 Inter 和 Geist Mono 通过 Fontsource 分发（SIL OFL 1.1）。`public/previews/` 中的项目封面和地图以[参考视频](https://x.com/0xclayo/status/2132607885041426920)内的局部静态素材整理，地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。第三方图像、品牌和项目不包含在本仓库的 MIT 授权内，公开发布前须核实使用权。

字体：Mona Sans、Maple Mono 为 SIL OFL 1.1。Departure Mono 的 GitHub 仓库标记 MIT，Fontsource 发行注明 Helena Zhang。字体文件不在这个仓库里。

Flexoki、Spectral.js、morphicons、Fluent Emoji 见各自许可证。应用内「署名」页有逐条说明。

不要把 CozyClay 或 Figma to Code 的源码并进本仓库，除非你打算让整个分发遵循 AGPL 或 GPL。
