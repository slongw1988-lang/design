import { useRef, type CSSProperties } from "react";
import { artwork, catalog, type Project } from "./catalog";

type DeckProps = {
  item: Project;
  select: (index: number) => void;
  open: (item: Project) => void;
};

/** 以封面中心为原点，根据景深递减卡片间距。宽屏和手机仅改变间距与首卡位置。 */
function position(offset: number): CSSProperties {
  const depth = Math.abs(offset);
  const steps = [0, 1, 1.52, 2.04, 2.47, 2.84, 3.15, 3.42, 3.65];
  const distance = Math.sign(offset) * (steps[depth] ?? 3.9);
  const y = offset <= 0 ? 0 : 28 + 12 * (depth - 1);
  const scale = depth ? 0.91 * 0.932 ** (depth - 1) : 1;
  const angle = Math.sign(offset);
  return {
    zIndex: 20 - depth,
    opacity: offset < -1 || depth > 8 ? 0 : offset < 0 ? 0.57 : depth === 8 ? 0.16 : 1,
    transform: `translateX(calc(var(--step) * ${distance})) translateY(${y}px) perspective(22000px) rotateY(calc(var(--angle) * ${angle})) skewY(${angle * 6}deg) scale(${scale})`,
  };
}

/** 支持指针拖动、触摸滑动、滚轮、卡片点选及键盘操作。 */
export function Deck({ item, select, open }: DeckProps) {
  const gesture = useRef({ start: 0, moved: false, last: 0 });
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
          return (
            <button className="astra-card" key={project.id} style={position(offset)}
              data-active={!offset} aria-label={`${offset ? "选择" : "展开"} ${project.name}`}
              aria-hidden={offset < -1 || offset > 7} tabIndex={offset ? -1 : 0}
              onClick={(event) => {
                if (event.detail && gesture.current.moved) return;
                if (offset) select(project.index);
                else open(project);
              }}
            >
              <span className="astra-cover">
                <i data-id={project.id} style={{ backgroundPosition: artwork(project.index) }} />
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
