/** Flexoki 色值，取自 kepano/flexoki 的 css/flexoki.css（MIT）。 */

export const flexokiBase = {
  black: "#100F0F",
  950: "#1C1B1A",
  900: "#282726",
  850: "#343331",
  800: "#403E3C",
  700: "#575653",
  600: "#6F6E69",
  500: "#878580",
  400: "#9F9D96",
  300: "#B7B5AC",
  200: "#CECDC3",
  150: "#DAD8CE",
  100: "#E6E4D9",
  50: "#F2F0E5",
  paper: "#FFFCF0",
} as const;

export const flexokiHue = {
  red: {
    50: "#FFE1D5",
    100: "#FFCABB",
    150: "#FDB2A2",
    200: "#F89A8A",
    300: "#E8705F",
    400: "#D14D41",
    500: "#C03E35",
    600: "#AF3029",
    700: "#942822",
    800: "#6C201C",
    850: "#551B18",
    900: "#3E1715",
    950: "#261312",
  },
  orange: {
    50: "#FFE7CE",
    100: "#FED3AF",
    150: "#FCC192",
    200: "#F9AE77",
    300: "#EC8B49",
    400: "#DA702C",
    500: "#CB6120",
    600: "#BC5215",
    700: "#9D4310",
    800: "#71320D",
    850: "#59290D",
    900: "#40200D",
    950: "#27180E",
  },
  yellow: {
    50: "#FAEEC6",
    100: "#F6E2A0",
    150: "#F1D67E",
    200: "#ECCB60",
    300: "#DFB431",
    400: "#D0A215",
    500: "#BE9207",
    600: "#AD8301",
    700: "#8E6B01",
    800: "#664D01",
    850: "#503D02",
    900: "#3A2D04",
    950: "#241E08",
  },
  green: {
    50: "#EDEECF",
    100: "#DDE2B2",
    150: "#CDD597",
    200: "#BEC97E",
    300: "#A0AF54",
    400: "#879A39",
    500: "#768D21",
    600: "#66800B",
    700: "#536907",
    800: "#3D4C07",
    850: "#313D07",
    900: "#252D09",
    950: "#1A1E0C",
  },
  cyan: {
    50: "#DDF1E4",
    100: "#BFE8D9",
    150: "#A2DECE",
    200: "#87D3C3",
    300: "#5ABDAC",
    400: "#3AA99F",
    500: "#2F968D",
    600: "#24837B",
    700: "#1C6C66",
    800: "#164F4A",
    850: "#143F3C",
    900: "#122F2C",
    950: "#101F1D",
  },
  blue: {
    50: "#E1ECEB",
    100: "#C6DDE8",
    150: "#ABCFE2",
    200: "#92BFDB",
    300: "#66A0C8",
    400: "#4385BE",
    500: "#3171B2",
    600: "#205EA6",
    700: "#1A4F8C",
    800: "#163B66",
    850: "#133051",
    900: "#12253B",
    950: "#101A24",
  },
  purple: {
    50: "#F0EAEC",
    100: "#E2D9E9",
    150: "#D3CAE6",
    200: "#C4B9E0",
    300: "#A699D0",
    400: "#8B7EC8",
    500: "#735EB5",
    600: "#5E409D",
    700: "#4F3685",
    800: "#3C2A62",
    850: "#31234E",
    900: "#261C39",
    950: "#1A1623",
  },
  magenta: {
    50: "#FEE4E5",
    100: "#FCCFDA",
    150: "#F9B9CF",
    200: "#F4A4C2",
    300: "#E47DA8",
    400: "#CE5D97",
    500: "#B74583",
    600: "#A02F6F",
    700: "#87285E",
    800: "#641F46",
    850: "#4F1B39",
    900: "#39172B",
    950: "#24131D",
  },
} as const;

export const hueOrder = [
  "red",
  "orange",
  "yellow",
  "green",
  "cyan",
  "blue",
  "purple",
  "magenta",
] as const;

export type HueName = (typeof hueOrder)[number];

export const hueLabel: Record<HueName, string> = {
  red: "红",
  orange: "橙",
  yellow: "黄",
  green: "绿",
  cyan: "青",
  blue: "蓝",
  purple: "紫",
  magenta: "品红",
};

export const flexokiSteps = [
  50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950,
] as const;

export type FlexokiStep = (typeof flexokiSteps)[number];

/** 把 #RGB 或 #RRGGBB 拆成 0–255 通道。非法输入退回墨色。 */
export function parseHex(hex: string): { r: number; g: number; b: number } {
  const raw = hex.trim().replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return { r: 16, g: 15, b: 15 };
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

/** 把三个通道收成 #RRGGBB。 */
export function toHex(r: number, g: number, b: number): string {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

/** 按相对亮度决定叠在色块上的字用纸色还是墨色。 */
export function inkOn(hex: string): string {
  const { r, g, b } = parseHex(hex);
  const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return y > 0.64 ? flexokiBase.black : flexokiBase.paper;
}
