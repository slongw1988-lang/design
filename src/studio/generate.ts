import { mixPaint } from "./color";
import { clampWeight, fontFaces } from "./fonts";
import { flexokiBase, flexokiHue } from "./flexoki";
import { sceneSlots } from "./scene";
import type {
  CameraId,
  EmojiId,
  FontId,
  IconId,
  LayoutId,
  MotionId,
  PatternId,
  SceneItem,
  SceneKind,
  StudioSpec,
} from "./types";
import {
  cameraLabel,
  iconLabel,
  layoutLabel,
  motionLabel,
  patternLabel,
  sceneLabel,
} from "./types";

export const defaultPrompt = "一家社区咖啡店的会员卡，温暖、纸感、少而清楚";

export const samplePrompts = [
  { label: "咖啡会员卡", text: defaultPrompt },
  { label: "夜间骑行", text: "夜间骑行记录，冷静、深色、仪表盘" },
  { label: "杂志长文", text: "独立杂志的一篇长文，编辑、阅读" },
  { label: "植物上新", text: "街角植物店本周上新，自然、卡片" },
];

/** FNV-1a。同一句提示永远得到同一套方案。 */
export function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** 用哈希在列表里取一项，避免每次刷新都变。 */
function pick<T>(value: string, salt: string, list: readonly T[]): T {
  const index = hashString(`${salt}:${value}`) % list.length;
  return list[index] as T;
}

/** 找到第一组命中的关键词，没有就返回空。 */
function matchKeyword(prompt: string, table: Array<{ keys: string[]; id: string }>): string | null {
  const hit = table.find((row) => row.keys.some((key) => prompt.toLowerCase().includes(key.toLowerCase())));
  return hit ? hit.id : null;
}

/** 从提示里抽出短名称，优先用引号里的叫法。 */
function productNameFrom(prompt: string): string {
  const quoted = prompt.match(/[「“"]([^」”"]{1,18})[」”"]/);
  if (quoted?.[1]) return quoted[1].trim();
  const first = prompt.split(/[，。,.\n]/)[0]?.trim() ?? "";
  const trimmed = first.replace(/的?(会员卡|专题|首页|界面|应用|海报|长文).*$/u, "").trim();
  const name = (trimmed || first || "未命名").slice(0, 14);
  return name || "未命名";
}

/** 按题材写三个具体要点，而不是空泛的功能列表。 */
function pointsFor(prompt: string): [string, string, string] {
  if (/咖啡|会员/.test(prompt)) return ["到店记一笔", "第三杯起少付", "生日当月一张纸质券"];
  if (/骑行|运动|夜间/.test(prompt)) return ["只留这一段路", "三个数就够看", "夜里把亮度降下来"];
  if (/杂志|编辑|长文|阅读/.test(prompt)) return ["一篇文章一个栏", "引用单独成行", "图片不打断句子"];
  if (/植物|商店|上新/.test(prompt)) return ["本周到店三种", "浇水写在卡片背面", "售罄就从架上拿掉"];
  return ["一句话说清它是什么", "三个要点，不再加第四个", "颜色留在同一套色票里"];
}

/** 把提示里的形状词收成舞台上的体块。没有就摆一组静物。 */
function sceneFrom(prompt: string, accent: string, accent2: string, paper: string): SceneItem[] {
  const kinds: SceneKind[] = [];
  if (/球|圆球|sphere|orb/i.test(prompt)) kinds.push("sphere");
  if (/环|甜甜圈|torus/i.test(prompt)) kinds.push("torus");
  if (/盒|方块|立方|box|cube/i.test(prompt)) kinds.push("box");
  if (/柱|杯|cylinder|cup/i.test(prompt)) kinds.push("cylinder");
  if (/锥|cone/i.test(prompt)) kinds.push("cone");
  if (/晶|宝石|钻|icosa/i.test(prompt)) kinds.push("icosa");
  const chosen = kinds.length > 0 ? kinds.slice(0, 5) : (["cylinder", "sphere", "box", "torus"] as SceneKind[]);
  const colors = [accent, accent2, paper === flexokiBase.paper ? flexokiBase[200] : flexokiBase[300], accent];
  return chosen.map((kind, index) => {
    const slot = sceneSlots[index % sceneSlots.length] ?? [0, 0];
    return {
      id: `${kind}-${index + 1}`,
      kind,
      x: slot[0],
      z: slot[1],
      scale: 0.62 + (index % 3) * 0.12,
      color: colors[index % colors.length] ?? accent,
      turn: index * 0.4,
    };
  });
}

/**
 * 本地设计推演。不调用模型，同一句提示得到同一套版式、字体、颜料和舞台。
 * 关键词决定方向，其余用文本哈希做稳定抽样。
 */
export function generateSpec(promptRaw: string): StudioSpec {
  const prompt = promptRaw.trim() || defaultPrompt;
  const productName = productNameFrom(prompt);
  const dark = /夜|暗黑|深色|dark|midnight/i.test(prompt);

  const layout =
    (matchKeyword(prompt, [
      { keys: ["杂志", "编辑", "长文", "editorial"], id: "editorial" },
      { keys: ["分屏", "左右", "对照", "split"], id: "split" },
      { keys: ["清单", "步骤", "列表", "stack"], id: "stack" },
      { keys: ["首屏", "发布", "着陆", "hero"], id: "hero" },
      { keys: ["卡片", "会员卡", "便当", "网格", "仪表", "bento", "dashboard"], id: "bento" },
    ]) as LayoutId | null) ?? pick<LayoutId>(prompt, "layout", ["bento", "split", "editorial", "stack", "hero"]);

  const font =
    (matchKeyword(prompt, [
      { keys: ["像素", "代码", "终端", "departure"], id: "departure" },
      { keys: ["等宽", "阅读", "正文", "maple"], id: "maple" },
      { keys: ["几何", "品牌", "标题", "mona"], id: "mona" },
    ]) as FontId | null) ?? (layout === "editorial" ? "mona" : pick<FontId>(prompt, "font", ["mona", "maple", "departure"]));

  const pattern =
    (matchKeyword(prompt, [
      { keys: ["纸", "颗粒", "grain"], id: "grain" },
      { keys: ["圆点", "波点", "dots"], id: "dots" },
      { keys: ["网格", "grid"], id: "grid" },
      { keys: ["斜线", "diagonal"], id: "diagonal" },
      { keys: ["浪", "wave"], id: "waves" },
      { keys: ["光斑", "渐变", "mesh"], id: "mesh" },
      { keys: ["条纹", "stripe"], id: "stripes" },
      { keys: ["十字", "cross"], id: "cross" },
      { keys: ["圆环", "rings"], id: "rings" },
      { keys: ["等距", "iso"], id: "isometric" },
    ]) as PatternId | null) ??
    pick<PatternId>(prompt, "pattern", ["dots", "grid", "diagonal", "waves", "mesh", "grain", "stripes", "cross", "rings", "isometric"]);

  const motion =
    (matchKeyword(prompt, [
      { keys: ["遮罩", "mask"], id: "mask" },
      { keys: ["弹", "pop"], id: "pop" },
      { keys: ["擦除", "wipe"], id: "wipe" },
      { keys: ["过冲", "overshoot"], id: "overshoot" },
      { keys: ["升起", "rise"], id: "rise" },
    ]) as MotionId | null) ?? "rise";

  const icon =
    (matchKeyword(prompt, [
      { keys: ["播放", "play"], id: "play" },
      { keys: ["搜索", "search"], id: "search" },
      { keys: ["菜单", "menu"], id: "menu" },
      { keys: ["关闭", "close"], id: "close" },
      { keys: ["加号", "plus"], id: "plus" },
    ]) as IconId | null) ?? pick<IconId>(prompt, "icon", ["arrow", "plus", "play", "search"]);

  const camera =
    (matchKeyword(prompt, [
      { keys: ["俯视", "顶视", "top"], id: "top" },
      { keys: ["特写", "close"], id: "close" },
      { keys: ["正面", "front"], id: "front" },
    ]) as CameraId | null) ?? "threeQuarter";

  const palette = matchKeyword(prompt, [
    { keys: ["咖啡", "温暖", "暖", "秋", "橙", "warm", "coffee"], id: "warm" },
    { keys: ["冷静", "科技", "蓝", "海", "cool", "blue"], id: "cool" },
    { keys: ["自然", "植物", "绿", "green"], id: "green" },
    { keys: ["浪漫", "粉", "品红", "magenta"], id: "magenta" },
    { keys: ["葡萄", "紫", "purple"], id: "purple" },
    { keys: ["红", "red"], id: "red" },
    { keys: ["黄", "阳光", "yellow"], id: "yellow" },
    { keys: ["青", "cyan"], id: "cyan" },
  ]);

  const pairs = {
    warm: [flexokiHue.orange[400], flexokiHue.yellow[300], "橙 / 黄"],
    cool: [flexokiHue.blue[600], flexokiHue.cyan[400], "蓝 / 青"],
    green: [flexokiHue.green[600], flexokiHue.yellow[400], "绿 / 黄"],
    magenta: [flexokiHue.magenta[500], flexokiHue.orange[300], "品红 / 橙"],
    purple: [flexokiHue.purple[500], flexokiHue.blue[300], "紫 / 蓝"],
    red: [flexokiHue.red[500], flexokiHue.orange[400], "红 / 橙"],
    yellow: [flexokiHue.yellow[400], flexokiHue.orange[300], "黄 / 橙"],
    cyan: [flexokiHue.cyan[500], flexokiHue.blue[300], "青 / 蓝"],
  } as const;
  const pair = pairs[(palette as keyof typeof pairs) || "warm"] ?? pairs.warm;
  const mixT = dark ? 0.35 : 0.42;
  const colorA = pair[0];
  const colorB = pair[1];
  const accent = mixPaint(colorA, colorB, mixT);
  const accent2 = mixPaint(colorA, colorB, dark ? 0.72 : 0.18);

  const paper = dark ? flexokiBase[950] : flexokiBase.paper;
  const ink = dark ? flexokiBase.paper : flexokiBase.black;
  const muted = dark ? flexokiBase[300] : flexokiBase[600];
  const scene = sceneFrom(prompt, accent, accent2, paper);

  const headlines = [
    `${productName}，少说一点`,
    `先看见${productName}`,
    `${productName}就放在这里`,
  ];
  const subheads = [
    "主标题、三个要点、一种主色。其余留给纸面。",
    "把要说的说完就停。动效只负责让它出现。",
    dark ? "夜里把对比留住，装饰收起来。" : "像一页印刷品，不像又一块仪表盘。",
  ];
  const headline = pick(prompt, "headline", headlines);
  const subhead = pick(prompt, "subhead", subheads);
  const points = pointsFor(prompt);
  const eyebrow = layoutLabel[layout];
  const emoji: EmojiId = /咖啡|饮/.test(prompt)
    ? "beverage"
    : /植物|自然/.test(prompt)
      ? "rainbow"
      : /杂志|编辑/.test(prompt)
        ? "palette"
        : /心|浪漫/.test(prompt)
          ? "heart"
          : dark
            ? "star"
            : "sparkles";

  const fontNote = /衬线/.test(prompt)
    ? "提示提到衬线。这三套里没有衬线，改用 Mona Sans 的人文比例。"
    : fontFaces[font].note;

  const rationale = [
    `版式是「${layoutLabel[layout]}」。${palette ? "色彩关键词已对上。" : "提示没指定版式时，按文本做了稳定选择。"}`,
    `字体用 ${fontFaces[font].label}。${fontNote}`,
    `纸色${dark ? "走深夜" : "用 Flexoki 纸色"}，主色是${pair[2]}的光谱混合。`,
    `图案是「${patternLabel[pattern]}」，舞台是${cameraLabel[camera]}机位，${scene.map((item) => sceneLabel[item.kind]).join("、")}。图标停在「${iconLabel[icon]}」，入场是「${motionLabel[motion]}」。`,
  ];

  return {
    prompt,
    productName,
    eyebrow,
    headline,
    subhead,
    points,
    stat: (hashString(productName) % 36) + 18,
    statLabel: /咖啡|会员/.test(prompt) ? "本周回访" : /骑行/.test(prompt) ? "本周公里" : "今日到访",
    cta: dark ? "进入夜间" : "开始使用",
    layout,
    font,
    fontWeight: clampWeight(font, font === "departure" ? 400 : 650),
    paper,
    ink,
    muted,
    colorA,
    colorB,
    mixT,
    accent,
    accent2,
    pattern,
    motion,
    icon,
    scene,
    camera,
    shot: {
      kicker: eyebrow,
      title: headline,
      subtitle: subhead,
      align: layout === "hero" ? "center" : "top",
      emoji,
    },
    rationale,
    dark,
  };
}
