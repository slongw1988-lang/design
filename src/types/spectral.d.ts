/** spectral.js 3 没有自带类型，这里只声明工坊用到的表面。 */
declare module "spectral.js" {
  export class Color {
    constructor(input: string);
    toString(): string;
    sRGB: [number, number, number];
  }

  /** 按 Kubelka-Munk 把若干颜料和配比混成一种颜色。 */
  export function mix(...entries: [Color, number][]): Color;

  /** 在两种颜料之间做光谱过渡，返回 size 个颜色。 */
  export function palette(a: Color, b: Color, size: number): Color[];

  const spectral: {
    Color: typeof Color;
    mix: typeof mix;
    palette: typeof palette;
  };

  export default spectral;
}
