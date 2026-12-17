# 设计工坊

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

字体和 Fluent 贴纸从 CDN 加载。断网时界面仍可用，拉丁字体和贴纸会退回系统字体和色块。

## 怎么用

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

字体：Mona Sans、Maple Mono 为 SIL OFL 1.1。Departure Mono 的 GitHub 仓库标记 MIT，Fontsource 发行注明 Helena Zhang。字体文件不在这个仓库里。

Flexoki、Spectral.js、morphicons、Fluent Emoji 见各自许可证。应用内「署名」页有逐条说明。

不要把 CozyClay 或 Figma to Code 的源码并进本仓库，除非你打算让整个分发遵循 AGPL 或 GPL。
