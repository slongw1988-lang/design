import { useRef, type CSSProperties } from "react";
import { artwork, catalog, type Project } from "./catalog";

type DeckProps = {
  item: Project;
  wide: boolean;
  select: (index: number) => void;
  open: (item: Project) => void;
};

/** 宽屏始终排满主卡和四个侧卡位；到列表末端时把空位依次让给左侧。 */
function sideSlots(index: number) {
  const before = Math.min(index, Math.max(1, index + 5 - catalog.length));
  return { before, after: 4 - before };
}

/** 宽屏以侧卡槽宽排布并补偿主卡半宽差，窄屏沿用参考片的非等距透视。 */
function position(offset: number, before: number, wide: boolean, hidden: boolean): CSSProperties {
  const depth = Math.abs(offset);
  const steps = [0, 1, 1.52, 2.04, 2.47, 2.84, 3.15, 3.42, 3.65];
  const angle = Math.sign(offset);
  const distance = wide ? before + offset : angle * (steps[depth] ?? 3.9);
  const y = wide ? depth * 12 : offset <= 0 ? 0 : 28 + 12 * (depth - 1);
  const scale = depth ? 0.91 * 0.932 ** (depth - 1) : 1;
  return {
    zIndex: 20 - depth,
    opacity: wide ? Number(!hidden) : offset < -1 || depth > 8 ? 0 : offset < 0 ? 0.57 : depth === 8 ? 0.16 : 1,
    transform: `translateX(calc(var(--step) * ${distance} + var(--half-diff, 0px) * ${angle})) translateY(${y}px) perspective(22000px) rotateY(calc(var(--angle) * ${angle})) skewY(${angle * (wide ? 4 : 6)}deg) scale(${scale})`,
  };
}

/** 支持指针拖动、触摸滑动、滚轮、卡片点选及键盘操作。 */
export function Deck({ item, wide, select, open }: DeckProps) {
  const gesture = useRef({ start: 0, moved: false, last: 0 });
  const { before, after } = wide ? sideSlots(item.index) : { before: 1, after: 7 };
  return (
    <div className="astra-stage">
      <div className="astra-rail" aria-label="项目卡片栈"
        onPointerDown={(event) => {
          (event.target as HTMLElement).closest("button")?.setPointerCapture(event.pointerId);
          gesture.current.start = event.clientX;
          gesture.current.moved = false;
        }}
        onPointerUp={(event) => {
          const dx = gesture.current.start - event.clientX;
          if (Math.abs(dx) < 30) return;
          gesture.current.moved = true;
          select(item.index + Math.sign(dx) * Math.ceil(Math.abs(dx) / 175));
        }}
        onWheel={(event) => {
          const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
          if (Math.abs(delta) < 3 || event.timeStamp - gesture.current.last < 260) return;
          gesture.current.last = event.timeStamp;
          select(item.index + Math.sign(delta));
        }}
      >
        {catalog.map((project) => {
          const offset = project.index - item.index;
          const hidden = offset < -before || offset > after;
          return (
            <button className="astra-card" key={project.id} style={position(offset, before, wide, hidden)}
              data-active={!offset} aria-label={`${offset ? "选择" : "展开"} ${project.name}`}
              aria-hidden={hidden} tabIndex={offset ? -1 : 0}
              onClick={(event) => {
                if (event.detail && gesture.current.moved) return;
                if (offset) select(project.index);
                else open(project);
              }}
            >
              <span className="astra-cover">
                <img src={artwork(project)} alt="" draggable={false} data-id={project.id}
                  loading={hidden ? "lazy" : "eager"} fetchPriority={offset ? "auto" : "high"} />
                <small>▶ @{project.owner}</small>
              </span>
              <strong>{project.name}</strong>
              <span>{project.owner}</span>
              <span className="astra-foot">{project.id}<b>★ {project.stars}</b><small>{project.category}</small></span>
            </button>
          );
        })}
      </div>
      <aside className="astra-info" aria-live="polite">
        <div className="astra-mono">{item.id} / 040<a href={item.url} target="_blank" rel="noreferrer">GITHUB ↗</a></div>
        <div key={item.id} className="astra-copy">
          <small>{item.owner}</small>
          <h2>{item.name}</h2>
          <p>{item.description}</p>
        </div>
        <a className="astra-url" href={item.url} rel="noreferrer" target="_blank">github.com/{item.owner}/<strong>{item.slug}</strong></a>
        <div><b>ON GITHUB</b><a className="astra-open" href={item.url} rel="noreferrer" target="_blank">Open ↗</a></div>
      </aside>
    </div>
  );
}
