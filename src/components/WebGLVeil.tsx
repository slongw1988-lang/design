import { useEffect, useRef } from "react";
import { parseHex } from "../studio/flexoki";
import type { StudioSpec } from "../studio/types";

const vertexSource = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const fragmentSource = `
precision mediump float;
uniform vec2 u_res;
uniform vec2 u_pointer;
uniform float u_time;
uniform vec3 u_a;
uniform vec3 u_b;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv - u_pointer;
  float dist = length(p);
  float wave = sin(uv.x * 10.0 + u_time) * 0.5 + sin(uv.y * 8.0 - u_time * 0.7);
  float ink = smoothstep(0.55, 0.0, dist) + wave * 0.12;
  vec3 color = mix(u_a, u_b, clamp(uv.y + ink * 0.35, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

/** 编译一段着色器。失败时返回 null，调用方改走纯色。 */
function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * HTML 卡片上的 WebGL 罩层。
 * 指针移动光斑，文字留在 DOM 里，着色器只负责罩在上面的颜料。
 */
export function WebGLVeil({ spec }: { spec: StudioSpec }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const hostNode = host.current;
    const canvasNode = canvas.current;
    if (!hostNode || !canvasNode) return;
    const gl = canvasNode.getContext("webgl", { premultipliedAlpha: false, alpha: true });
    if (!gl) return;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolution = gl.getUniformLocation(program, "u_res");
    const pointer = gl.getUniformLocation(program, "u_pointer");
    const time = gl.getUniformLocation(program, "u_time");
    const colorA = gl.getUniformLocation(program, "u_a");
    const colorB = gl.getUniformLocation(program, "u_b");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointerRef = { x: 0.7, y: 0.3 };
    let frame = 0;
    let stopped = false;

    const paint = (now: number) => {
      if (stopped) return;
      const width = hostNode.clientWidth;
      const height = hostNode.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.max(1, Math.floor(width * ratio));
      const pixelHeight = Math.max(1, Math.floor(height * ratio));
      if (canvasNode.width !== pixelWidth || canvasNode.height !== pixelHeight) {
        canvasNode.width = pixelWidth;
        canvasNode.height = pixelHeight;
      }
      gl.viewport(0, 0, pixelWidth, pixelHeight);
      const first = parseHex(spec.accent2);
      const second = parseHex(spec.accent);
      gl.uniform2f(resolution, pixelWidth, pixelHeight);
      gl.uniform2f(pointer, pointerRef.x, 1 - pointerRef.y);
      gl.uniform1f(time, reduce ? 0 : now * 0.001);
      gl.uniform3f(colorA, first.r / 255, first.g / 255, first.b / 255);
      gl.uniform3f(colorB, second.r / 255, second.g / 255, second.b / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frame = window.requestAnimationFrame(paint);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = hostNode.getBoundingClientRect();
      pointerRef.x = (event.clientX - rect.left) / rect.width;
      pointerRef.y = (event.clientY - rect.top) / rect.height;
    };

    hostNode.addEventListener("pointermove", onPointer);
    frame = window.requestAnimationFrame(paint);

    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      hostNode.removeEventListener("pointermove", onPointer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteBuffer(buffer);
    };
  }, [spec.accent, spec.accent2]);

  return (
    <div
      ref={host}
      data-testid="webgl-card"
      className="relative min-h-[280px] overflow-hidden rounded-3xl border border-[#DAD8CE]"
      style={{ background: spec.paper, color: spec.ink }}
    >
      <canvas
        ref={canvas}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ mixBlendMode: spec.dark ? "screen" : "multiply", opacity: 0.72 }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex min-h-[280px] flex-col justify-between p-6">
        <p className="text-xs tracking-[0.16em]" style={{ color: spec.muted }}>
          HTML 上的 WebGL
        </p>
        <div>
          <h3 className="max-w-sm text-3xl leading-tight">{spec.headline}</h3>
          <p className="mt-3 max-w-sm text-sm leading-6" style={{ color: spec.muted }}>
            字在文档里。罩层跟着指针走，不把文字画进画布。
          </p>
        </div>
      </div>
    </div>
  );
}
