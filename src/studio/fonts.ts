import type { FontId } from "./types";

export type FontFace = {
  id: FontId;
  label: string;
  css: string;
  canvas: string;
  note: string;
  weights: number[];
};

/** 三套展示字体。中文不打包 CJK 字库，缺字时走系统黑体。 */
export const fontFaces: Record<FontId, FontFace> = {
  mona: {
    id: "mona",
    label: "Mona Sans",
    css: '"Mona Sans Variable", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "WenQuanYi Micro Hei", "Droid Sans Fallback", sans-serif',
    canvas: "Mona Sans Variable",
    note: "GitHub 的可变无衬线，适合界面和标题。OFL，保留 Mona 这个字体名。",
    weights: [400, 500, 600, 700, 800],
  },
  maple: {
    id: "maple",
    label: "Maple Mono",
    css: '"Maple Mono", "PingFang SC", "Hiragino Sans GB", "WenQuanYi Micro Hei Mono", "Droid Sans Fallback", ui-monospace, monospace',
    canvas: "Maple Mono",
    note: "圆角等宽。CDN 只取拉丁子集，中文仍用系统黑体，避免塞进整套字库。",
    weights: [400, 600, 700],
  },
  departure: {
    id: "departure",
    label: "Departure Mono",
    css: '"Departure Mono", "PingFang SC", "Hiragino Sans GB", "WenQuanYi Micro Hei Mono", "Droid Sans Fallback", ui-monospace, monospace',
    canvas: "Departure Mono",
    note: "像素等宽，只有 400 字重。适合代码和夜间界面。",
    weights: [400],
  },
};

/** 把字重收进这套字体实际提供的档位。 */
export function clampWeight(font: FontId, weight: number): number {
  const weights = fontFaces[font].weights;
  return weights.reduce((best, item) =>
    Math.abs(item - weight) < Math.abs(best - weight) ? item : best,
  );
}
