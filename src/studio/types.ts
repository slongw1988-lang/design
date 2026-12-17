export type FontId = "mona" | "maple" | "departure";
export type LayoutId = "bento" | "split" | "editorial" | "stack" | "hero";
export type PatternId =
  | "dots"
  | "grid"
  | "diagonal"
  | "waves"
  | "mesh"
  | "grain"
  | "stripes"
  | "cross"
  | "rings"
  | "isometric";
export type MotionId = "rise" | "mask" | "pop" | "wipe" | "overshoot";
export type IconId = "menu" | "close" | "play" | "arrow" | "plus" | "search";
export type SceneKind = "box" | "sphere" | "torus" | "cylinder" | "cone" | "icosa";
export type CameraId = "front" | "threeQuarter" | "top" | "close";
export type ShotAlign = "top" | "center" | "bottom";
export type EmojiId = "sparkles" | "star" | "beverage" | "palette" | "rainbow" | "heart";

export type SceneItem = {
  id: string;
  kind: SceneKind;
  x: number;
  z: number;
  scale: number;
  color: string;
  turn: number;
};

export type ShotSpec = {
  kicker: string;
  title: string;
  subtitle: string;
  align: ShotAlign;
  emoji: EmojiId;
};

export type StudioSpec = {
  prompt: string;
  productName: string;
  eyebrow: string;
  headline: string;
  subhead: string;
  points: [string, string, string];
  stat: number;
  statLabel: string;
  cta: string;
  layout: LayoutId;
  font: FontId;
  fontWeight: number;
  paper: string;
  ink: string;
  muted: string;
  colorA: string;
  colorB: string;
  mixT: number;
  accent: string;
  accent2: string;
  pattern: PatternId;
  motion: MotionId;
  icon: IconId;
  scene: SceneItem[];
  camera: CameraId;
  shot: ShotSpec;
  rationale: string[];
  dark: boolean;
};

export const layoutLabel: Record<LayoutId, string> = {
  bento: "便当格",
  split: "分屏",
  editorial: "杂志",
  stack: "清单",
  hero: "首屏",
};

export const patternLabel: Record<PatternId, string> = {
  dots: "圆点",
  grid: "网格",
  diagonal: "斜线",
  waves: "波浪",
  mesh: "光斑",
  grain: "纸颗粒",
  stripes: "条纹",
  cross: "十字",
  rings: "圆环",
  isometric: "等距",
};

export const motionLabel: Record<MotionId, string> = {
  rise: "缓出升起",
  mask: "遮罩揭开",
  pop: "弹簧弹出",
  wipe: "横向擦除",
  overshoot: "过冲落定",
};

export const iconLabel: Record<IconId, string> = {
  menu: "菜单",
  close: "关闭",
  play: "播放",
  arrow: "箭头",
  plus: "加号",
  search: "搜索",
};

export const cameraLabel: Record<CameraId, string> = {
  front: "正面",
  threeQuarter: "四分之三",
  top: "俯视",
  close: "特写",
};

export const sceneLabel: Record<SceneKind, string> = {
  box: "方块",
  sphere: "球体",
  torus: "环",
  cylinder: "圆柱",
  cone: "圆锥",
  icosa: "晶体",
};

export const shotAlignLabel: Record<ShotAlign, string> = {
  top: "文案在上",
  center: "文案居中",
  bottom: "文案在下",
};

export const emojiLabel: Record<EmojiId, string> = {
  sparkles: "火花",
  star: "星星",
  beverage: "热饮",
  palette: "调色板",
  rainbow: "彩虹",
  heart: "闪光心",
};
