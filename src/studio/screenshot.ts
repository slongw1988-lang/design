import { fontFaces } from "./fonts";
import { inkOn, parseHex, toHex } from "./flexoki";
import type { EmojiId, PatternId, StudioSpec } from "./types";

export const shotWidth = 1290;
export const shotHeight = 2796;

/** 只在运行时向官方 CDN 要这 6 枚贴纸，仓库里不放图片。 */
export const emojiAssets: Record<EmojiId, { label: string; src: string }> = {
  sparkles: {
    label: "火花",
    src: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Sparkles/3D/sparkles_3d.png",
  },
  star: {
    label: "星星",
    src: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Star/3D/star_3d.png",
  },
  beverage: {
    label: "热饮",
    src: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Hot%20beverage/3D/hot_beverage_3d.png",
  },
  palette: {
    label: "调色板",
    src: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Artist%20palette/3D/artist_palette_3d.png",
  },
  rainbow: {
    label: "彩虹",
    src: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Rainbow/3D/rainbow_3d.png",
  },
  heart: {
    label: "闪光心",
    src: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Sparkling%20heart/3D/sparkling_heart_3d.png",
  },
};

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

/** 预载贴纸。失败时返回 null，画布改画一个色块，不让导出中断。 */
export function loadEmoji(id: EmojiId): Promise<HTMLImageElement | null> {
  const src = emojiAssets[id].src;
  const cached = imageCache.get(src);
  if (cached) return cached;
  const pending = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
  imageCache.set(src, pending);
  return pending;
}

/** 等画布字体就绪。CDN 没到时，中文仍落到系统黑体。 */
export async function prepareShotFonts(spec: StudioSpec): Promise<void> {
  const face = fontFaces[spec.font].canvas;
  try {
    await document.fonts.load(`${spec.fontWeight} 96px "${face}"`);
    await document.fonts.load(`400 42px "${face}"`);
  } catch {
    /* 字体加载失败不阻塞导出 */
  }
}

/** 按字符折行。标点留在上一行，避免一行以逗号开头。 */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  const punctuation = "，。、；：！？,.!";
  for (const character of Array.from(text)) {
    const next = line + character;
    const tooWide = line.length > 0 && ctx.measureText(next).width > maxWidth;
    if (tooWide && punctuation.includes(character)) {
      lines.push(next);
      line = "";
    } else if (tooWide) {
      lines.push(line);
      line = character;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 5);
}

/** 在截图底上铺一层简化图案，和画布里的图案同一套名字。 */
function paintPattern(
  ctx: CanvasRenderingContext2D,
  pattern: PatternId,
  accent: string,
): void {
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  if (pattern === "dots" || pattern === "rings") {
    for (let y = 80; y < shotHeight; y += pattern === "rings" ? 140 : 72) {
      for (let x = 70; x < shotWidth; x += pattern === "rings" ? 140 : 72) {
        ctx.beginPath();
        ctx.arc(x, y, pattern === "rings" ? 28 : 4, 0, Math.PI * 2);
        if (pattern === "rings") ctx.stroke();
        else ctx.fill();
      }
    }
  } else if (pattern === "stripes" || pattern === "diagonal") {
    ctx.lineWidth = 2;
    for (let offset = -shotHeight; offset < shotWidth + shotHeight; offset += 48) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + (pattern === "diagonal" ? shotHeight : 0), shotHeight);
      ctx.stroke();
    }
  } else {
    ctx.lineWidth = 2;
    for (let x = 0; x <= shotWidth; x += 86) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, shotHeight);
      ctx.stroke();
    }
    for (let y = 0; y <= shotHeight; y += 86) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(shotWidth, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** 把当前截图方案画进 1290×2796，这是 6.7 英寸 App Store 的像素尺寸。 */
export function paintShot(
  ctx: CanvasRenderingContext2D,
  spec: StudioSpec,
  emoji: HTMLImageElement | null,
): void {
  const { shot } = spec;
  ctx.clearRect(0, 0, shotWidth, shotHeight);
  ctx.fillStyle = spec.paper;
  ctx.fillRect(0, 0, shotWidth, shotHeight);
  paintPattern(ctx, spec.pattern, spec.accent);

  const wash = parseHex(spec.accent);
  const glow = ctx.createRadialGradient(1000, 280, 40, 1000, 420, 760);
  glow.addColorStop(0, toHex(wash.r, wash.g, wash.b));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, shotWidth, shotHeight);
  ctx.globalAlpha = 1;

  const face = fontFaces[spec.font].canvas;
  const margin = 96;
  const contentWidth = shotWidth - margin * 2;
  const emojiSize = 240;
  const emojiX = shotWidth - margin - emojiSize;
  const textWidth = emojiX - margin - 40;
  ctx.textBaseline = "top";
  ctx.fillStyle = spec.ink;
  ctx.font = `600 48px "${face}", "WenQuanYi Micro Hei", sans-serif`;
  const kickerY = shot.align === "bottom" ? 1560 : shot.align === "center" ? 780 : 240;
  ctx.fillText(shot.kicker, margin, kickerY);

  ctx.font = `${spec.fontWeight} 108px "${face}", "WenQuanYi Micro Hei", sans-serif`;
  const titleLines = wrapText(ctx, shot.title, textWidth);
  titleLines.forEach((line, index) => {
    ctx.fillText(line, margin, kickerY + 80 + index * 128);
  });

  ctx.font = `400 48px "${face}", "WenQuanYi Micro Hei", sans-serif`;
  ctx.fillStyle = spec.muted;
  const subLines = wrapText(ctx, shot.subtitle, textWidth);
  const subY = kickerY + 100 + titleLines.length * 128;
  subLines.forEach((line, index) => {
    ctx.fillText(line, margin, subY + index * 68);
  });

  const emojiY = kickerY;
  if (emoji) {
    ctx.drawImage(emoji, emojiX, emojiY, emojiSize, emojiSize);
  } else {
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(emojiX + emojiSize / 2, emojiY + emojiSize / 2, 80, 0, Math.PI * 2);
    ctx.fill();
  }

  const cardY = Math.min(subY + subLines.length * 68 + 96, 1880);
  spec.points.forEach((point, index) => {
    const y = cardY + index * 180;
    ctx.fillStyle = index === 0 ? spec.accent : spec.dark ? "#282726" : "#FFFCF0";
    ctx.beginPath();
    ctx.roundRect(margin, y, contentWidth, 150, 36);
    ctx.fill();
    ctx.fillStyle = index === 0 ? inkOn(spec.accent) : spec.ink;
    ctx.font = `600 52px "${face}", "WenQuanYi Micro Hei", sans-serif`;
    ctx.fillText(point, margin + 48, y + 52);
  });
}
