import { useEffect, useRef } from "react";
import { parseHex } from "../studio/flexoki";
import type { StudioSpec } from "../studio/types";

/**
 * 程序化谐波。每一帧用正弦把一组线推开，颜色取当前主色。
 * 离开视口或系统要求减少动效时停在一帧上。
 */
export function ProceduralCanvas({ spec }: { spec: StudioSpec }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let stopped = false;
    let visible = true;

    const draw = (now: number) => {
      if (stopped) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.max(1, Math.floor(width * ratio));
      const pixelHeight = Math.max(1, Math.floor(height * ratio));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = spec.paper;
      ctx.fillRect(0, 0, width, height);
      const { r, g, b } = parseHex(spec.accent);
      const time = reduce ? 0 : now;
      for (let index = 0; index < 16; index += 1) {
        const y = height * (0.12 + (index / 16) * 0.76);
        ctx.beginPath();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.25 + (index % 4) * 0.12})`;
        for (let x = 0; x <= width; x += 8) {
          const wave = Math.sin(x * 0.02 + time * 0.0015 + index * 0.45) * (8 + index * 0.8);
          const yPos = y + wave;
          if (x === 0) ctx.moveTo(x, yPos);
          else ctx.lineTo(x, yPos);
        }
        ctx.stroke();
      }
      if (!reduce && visible) frame = window.requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible && !reduce) frame = window.requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    frame = window.requestAnimationFrame(draw);

    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [spec.accent, spec.paper]);

  return (
    <div data-testid="procedural" className="overflow-hidden rounded-3xl border border-[#DAD8CE]">
      <canvas ref={canvasRef} className="block h-[280px] w-full" role="img" aria-label="程序化谐波动画" />
    </div>
  );
}
