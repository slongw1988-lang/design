import spectral from "spectral.js";
import { parseHex, toHex } from "./flexoki";

/** 把任意十六进制收成 #RRGGBB。 */
function normalizeHex(hex: string): string {
  const { r, g, b } = parseHex(hex);
  return toHex(r, g, b);
}

/** 把 0–1 的滑杆值夹紧，避免配比跑出颜料模型。 */
function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * 用 Spectral.js 做颜料混合。
 * t = 0 全是第一种，t = 1 全是第二种。黄加蓝会偏绿，而不是发灰。
 */
export function mixPaint(hexA: string, hexB: string, t: number): string {
  const amount = clamp01(t);
  if (amount <= 0.001) return normalizeHex(hexA);
  if (amount >= 0.999) return normalizeHex(hexB);
  try {
    const mixed = spectral.mix(
      [new spectral.Color(hexA), 1 - amount],
      [new spectral.Color(hexB), amount],
    );
    return mixed.toString().toUpperCase();
  } catch {
    return mixRgb(hexA, hexB, amount);
  }
}

/** 普通的 sRGB 插值，用来并排对照颜料混合。 */
export function mixRgb(hexA: string, hexB: string, t: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const amount = clamp01(t);
  return toHex(
    a.r + (b.r - a.r) * amount,
    a.g + (b.g - a.g) * amount,
    a.b + (b.b - a.b) * amount,
  );
}

/** 两种颜料之间的光谱色阶，长度固定，方便色票展示。 */
export function paintRamp(hexA: string, hexB: string, size = 7): string[] {
  const count = Math.max(2, Math.round(size));
  try {
    return spectral
      .palette(new spectral.Color(hexA), new spectral.Color(hexB), count)
      .map((color) => color.toString().toUpperCase());
  } catch {
    return Array.from({ length: count }, (_, index) => mixRgb(hexA, hexB, index / (count - 1)));
  }
}
