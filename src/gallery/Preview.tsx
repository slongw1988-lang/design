import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { artwork, type Project } from "./catalog";
import "./preview.css";

type PreviewProps = { item: Project; close: () => void; tour: boolean };
const labels = ["Height", "Fog", "Glow"];
const stats = ["Part", "Repos", "Stars", "Total"];

/** 将时间点映射到 0–1，供推镜、打字、计数和参数演示共用。 */
function progress(frame: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (frame - start) / (end - start)));
}

/** 用同一个 30 fps 播放头驱动画面与终端；支持暂停、回放及逐帧定位。 */
function useTimeline() {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [frame, setFrame] = useState(reduced ? 180 : 40);
  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    const initial = frame;
    const timer = window.setInterval(() => {
      const next = initial + Math.round((performance.now() - start) * 0.03);
      setFrame(Math.min(next, 180));
      if (next >= 180) setPlaying(false);
    }, 1000 / 30);
    return () => clearInterval(timer);
    // 播放时以起始帧为基点，不在每一帧重启计时器。
  }, [playing]);

  /** 拖动时暂停，保留当前位置以便继续播放。 */
  function seek(next: number) {
    setPlaying(false);
    setFrame(next);
  }

  /** 在末帧再播放时从第一帧开始。 */
  function toggle() {
    if (frame === 180) setFrame(0);
    setPlaying(!playing);
  }
  return { frame, playing, seek, toggle };
}

/** 按轨道展示片段及当前时间，透明原生滑杆让键盘与触屏也可精确定位。 */
function Timeline({ map, frame, seek }: { map: boolean; frame: number; seek: (frame: number) => void }) {
  return (
    <div className="astra-timeline">
      <div>{map ? "City" : "Scene"}<span>{map ? "mesh" : "cover"}</span><span>{map ? "roads" : "focus"}</span><span>labels</span></div>
      <div>Light<span>{map ? "night" : "tint"}</span><span>neon glow</span></div>
      <div>Camera<span>slow orbit</span><span>push-in</span></div>
      <div>Export<span>1080×1350 · 60 fps · loop</span></div>
      <div className="astra-scrub">
        <i style={{ left: `${frame / 1.8}%` }} />
        <input aria-label="时间线帧" type="range" min={0} max={180} value={frame} onChange={(event) => seek(+event.target.value)} />
      </div>
    </div>
  );
}

/** 复现片中命令行的打字与勾选过程，仅展示本地分镜，不发起远程命令。 */
function Terminal({ item, frame, map }: { item: Project; frame: number; map: boolean }) {
  const command = `$${item.slug.toLowerCase()} `;
  const prompt = map ? "a 3D map of Tokyo at night: extruded buildings, neon roads, slow orbit camera" : `preview ${item.name}: ${item.description}`;
  const count = Math.floor(progress(frame, 47, 97) * (command.length + prompt.length));
  const steps = [
    map ? "city mesh built · Map.tsx" : `preview · ${item.slug}`,
    map ? "night palette + glow · theme.ts" : "camera + light · theme.ts",
    "orbit.mp4 · 1080×1350 · 60 fps",
  ];
  return (
    <div className="astra-cli" aria-label="本地命令行动画示例">
      <div><i className="astra-mark" />CODEX CLI<b>GPT-6.3 ASTRA</b><small>PROMPT → ORBIT.MP4</small></div>
      <p><em>›</em><span>{command.slice(0, count)}</span>{prompt.slice(0, Math.max(0, count - command.length))}</p>
      <ol>
        {steps.map((step, i) => {
          const ready = frame >= 104 + i * 14;
          if (i > 0 && frame < 104 + (i - 1) * 14) return null;
          return <li key={step}><i>{ready ? "✓" : ""}</i>{ready && step}</li>;
        })}
      </ol>
    </div>
  );
}

/** 通过本地贴图、镜头变换和滤色模拟参考片的城市取景，三条滑杆均可即时接管。 */
export function Preview({ item, close, tour }: PreviewProps) {
  const map = item.slug === "map3d";
  const { frame, playing, seek, toggle } = useTimeline();
  const [values, setValues] = useState([0.3, 0, 0]);
  useEffect(() => {
    if (tour) setValues([0.3 + 0.7 * progress(frame, 64, 85), 0.55 * progress(frame, 92, 110), 0.8 * progress(frame, 122, 140)]);
  }, [frame, tour]);

  const [height, fog, glow] = values;
  const push = progress(frame, 126, 151);
  const zoom = 1 + height * 0.1 + push * 0.64;
  const camera = {
    transform: `scale(${zoom}) translate(${height * 3 * Math.sin(frame / 43)}%, ${push * 4}%)`,
    filter: `saturate(${1 + glow * 0.35}) brightness(${1 + glow * 0.06})`,
  };
  const atmosphere = 1 - fog * 0.25;
  const numbers = ["2", "20", `★ ${Math.round(86 * (1 - (1 - progress(frame, 50, 91)) ** 3)) || "0"}${frame > 50 ? "K" : ""}`, "40"];

  return (
    <>
      <div className="astra-skill astra-mono">
        SKILL {item.id} / <span>{item.name}</span>
        <a href={item.url} target="_blank" rel="noreferrer"><b>{item.path}</b></a>
        <button aria-label="关闭预览" onClick={close}>×</button>
      </div>
      <div className="astra-editor">
        <div className="astra-movie">
          <button className="astra-screen" onClick={toggle} aria-label={playing ? "暂停预览" : "播放预览"}>
            {map ? (
              <span className="astra-map">
                <small>3d map<br />Create 3D maps based on maps and export them in 3D format</small>
                <span style={{ opacity: atmosphere }}>
                  <i style={camera} />
                  <i style={{
                    ...camera,
                    transform: `scale(${0.82 + 0.2 * push + 0.06 * height})`,
                    opacity: progress(push, 0.77, 1),
                  }} />
                </span>
                <small>Leaflet | © OpenStreetMap</small>
              </span>
            ) : (
              <span className="astra-cover"><i style={{ ...camera, opacity: atmosphere, backgroundPosition: artwork(item.index) }} /></span>
            )}
            <span className="astra-mono">REPO PREVIEW<small>{map ? "3D CITY FROM A PROMPT" : item.name}</small></span>
            <span className="astra-play">{playing ? "Ⅱ" : "▶"}</span>
          </button>
          <div className="astra-frame">{String(frame).padStart(3, "0")} / 180 · 30 FPS<span>{map ? "Map" : "Preview"}.tsx</span></div>
          <Timeline frame={frame} seek={seek} map={map} />
        </div>
        <div className="astra-params">
          <h2>{map ? "Map it." : "Try it."}<br />Style it.<br /><span>Ship it.</span></h2>
          <p>{map ? <>Name a city. <span>Map3D</span> gives your agent the whole skyline in 3D.</> : <><span>{item.name}.</span> {item.description}</>}</p>
          <div className="astra-controls">
            {labels.map((label, i) => (
              <label key={label}>{label}<span>{values[i].toFixed(2)}</span>
                <input aria-label={label} type="range" min={0} max={1} step={0.01} value={values[i]}
                  style={{ background: `linear-gradient(to right, var(--ink) ${values[i] * 100}%, #d1d0d6 0)` }}
                  onChange={(event) => setValues(values.map((v, j) => i === j ? +event.target.value : v))}
                />
              </label>
            ))}
          </div>
          <a href={item.url} target="_blank" rel="noreferrer" className="astra-url">github.com/{item.owner}/<strong>{item.slug}</strong></a>
        </div>
      </div>
      <Terminal frame={frame} item={item} map={map} />
      <dl className="astra-stats">
        {stats.map((stat, i) => <div key={stat}><dt>{stat}</dt><dd>{numbers[i]}</dd></div>)}
      </dl>
    </>
  );
}
