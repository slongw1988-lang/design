import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { artwork, catalog, categories, matches, type Category, type Project } from "./catalog";
import { Deck } from "./Deck";
import { Preview } from "./Preview";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./gallery.css";

type View = "deck" | "grid" | "preview";
const tabs = Object.keys(categories) as Category[];
const cues = [0, 840, 1280, 1730, 2170, 6830, 7550, 7970, 8410, 8880, 9380, 9900, 10380, 10810, 11260, 11700, 12140, 12590, 13030, 13470];

/** 按高度缩放画板；横屏在可用宽度足够时重新分配卡位，手机保持独立滚动布局。 */
function boardLayout() {
  const { innerWidth: width, innerHeight: height } = window;
  const wide = width >= 864 && width / height >= 1.2;
  const minimum = wide ? 0.8 : 0.82;
  const zoom = width < 680 ? 1 : Math.max(minimum, Math.min(width / 720, height / 900, 2));
  return { zoom, wide };
}

/** 星芒标志也作为演示入口；播放过程使用与手动操作相同的界面。 */
function Heading({ category, grid, play }: { category: Category; grid: boolean; play: () => void }) {
  return (
    <div className="astra-heading">
      <p className="astra-mono">
        <span>{grid || category === "Everything" || category === "UI" ? "PART 2" : category.toUpperCase()}</span>
        {" / "}{grid ? "20 MORE REPOS · 40 IN TOTAL" : categories[category]}
      </p>
      <h1>
        <button className="astra-mark" onClick={play} title="播放交互演示 (Space)" aria-label="播放交互演示" />
        <strong>Astra 6.3</strong> <span>design studio</span>
      </h1>
    </div>
  );
}

/** 所有项目共享搜索、分类、预览和演示状态，返回时保留选中的卡片。 */
export function Gallery() {
  const [view, setView] = useState<View>("deck");
  const [index, setIndex] = useState(0);
  const [browsing, setBrowsing] = useState(false);
  const [query, setQuery] = useState("");
  const [tour, setTour] = useState(false);
  const [{ zoom, wide }, setLayout] = useState(boardLayout);
  const previous = useRef<View>("deck");
  const search = useRef<HTMLInputElement>(null);
  const navigation = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement>(null);
  const gridScroll = useRef(0);
  const reduce = useReducedMotion();
  const item = catalog[index];
  const results = catalog.filter((project) => matches(project, query));
  const category = view === "grid" || (view === "deck" && !index && !browsing) ? "Everything" : item.category;

  useEffect(() => {
    document.title = "Astra 6.3 design studio · 设计工坊";
    document.documentElement.lang = "en";
    /** 图片首次加载期间也可能切换横竖屏，订阅后补读一次并跳过相同布局。 */
    function resize() {
      const next = boardLayout();
      setLayout((current) => current.zoom === next.zoom && current.wide === next.wide ? current : next);
    }
    window.addEventListener("resize", resize);
    resize();
    return () => {
      document.documentElement.lang = "zh-CN";
      window.removeEventListener("resize", resize);
    };
  }, []);

  /** 手机分类条可横向滑动；切换项目时只滚动条内内容，不移动文档。 */
  useEffect(() => {
    const row = navigation.current;
    const active = row?.querySelector<HTMLButtonElement>("[aria-pressed=true]");
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2, behavior: reduce ? "instant" : "smooth" });
  }, [category, reduce]);

  /** 回到总览时恢复用户刚才浏览的行，打开预览时从地图顶端开始。 */
  useEffect(() => {
    if (content.current) content.current.scrollTop = view === "grid" ? gridScroll.current : 0;
  }, [view]);

  /** 回放只调度用户也能触发的状态，任何操作都可以中断接管。 */
  useEffect(() => {
    if (!tour) return;
    const timers = cues.map((time, i) => window.setTimeout(() => {
      setView("deck");
      setIndex(i);
    }, time));
    timers.push(window.setTimeout(() => setView("preview"), 2620));
    timers.push(window.setTimeout(() => {
      setView("grid");
      setTour(false);
    }, 13970));
    return () => timers.forEach(window.clearTimeout);
  }, [tour]);

  /** 从头开始，避免搜索结果和先前的预览影响演示。 */
  function play() {
    setQuery("");
    setBrowsing(false);
    previous.current = "deck";
    setTour(true);
  }

  /** 打开预览，保存来源以便关闭时回到原处。 */
  function open(project: Project) {
    if (view === "grid") gridScroll.current = content.current?.scrollTop ?? 0;
    previous.current = view === "preview" ? previous.current : view;
    setIndex(project.index);
    setView("preview");
  }

  /** 卡片栈按全部项目连续滑动，分类按钮是对应区段的跳转点。 */
  function select(next: number) {
    setBrowsing(true);
    setIndex(Math.max(0, Math.min(next, catalog.length - 1)));
    setQuery("");
    setView("deck");
  }

  useEffect(() => {
    /** 将方向键留给输入框、时间线和调节器。 */
    function keyboard(event: KeyboardEvent) {
      if (event.isComposing) return;
      setTour(false);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.current?.focus();
        search.current?.select();
      } else if (event.key === "Escape") {
        if (view === "preview") setView(previous.current);
        else {
          setQuery("");
          setView("deck");
        }
        search.current?.blur();
      } else if (!(event.target instanceof HTMLInputElement)) {
        if (view === "deck" && event.key === "ArrowRight") select(index + 1);
        if (view === "deck" && event.key === "ArrowLeft") select(index - 1);
        if (event.code === "Space" && event.target === document.body) {
          event.preventDefault();
          if (!tour) play();
        }
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [view, index, tour]);

  return (
    <div className="astra-page" onPointerDownCapture={() => setTour(false)} onWheelCapture={() => setTour(false)}>
      <div className="astra" style={{ zoom }} data-wide={wide} lang="en">
        <header>
          <div className="astra-brand astra-mono">
            <a href="#/studio" aria-label="进入设计工坊" title="进入设计工坊">DESIGN STUDIO / 021—040</a>
            <div><span>BUILT WITH</span><i className="astra-mark" /><strong>Codex</strong><b>GPT-6.3 ASTRA</b></div>
          </div>
          <form className="astra-search" role="search" onSubmit={(event) => {
            event.preventDefault();
            if (results.length) open(query.trim() ? results[0] : item);
            search.current?.blur();
          }}>
            <button type="button" aria-label="切换卡片栈和总览" aria-pressed={view === "grid"} onClick={() => {
              setQuery("");
              setView(view === "grid" ? "deck" : "grid");
            }}>The stack <small>20</small></button>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>
            <input type="search" ref={search} value={query} placeholder="Ask for a design skill..." aria-label="搜索设计技能" onChange={(event) => {
              setQuery(event.target.value);
              setView(event.target.value ? "grid" : "deck");
            }} />
            <button type="button" aria-label="聚焦搜索" onClick={() => search.current?.focus()}>⌘ K</button>
            <button type="submit" aria-label="打开预览" disabled={!results.length}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18V2m-7 7 7-7 7 7"/></svg>
            </button>
          </form>
        </header>
        <main className="astra-main" ref={content}>
          <AnimatePresence initial={false}>
            <motion.section key={view}
              className={`astra-view astra-${view}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, pointerEvents: "none" }}
              transition={{ duration: reduce ? 0 : 0.26 }}
            >
              {view === "preview" ? (
                <Preview key={item.id} item={item} close={() => setView(previous.current)} tour={tour} />
              ) : (
                <>
                  <Heading category={category} grid={view === "grid"} play={play} />
                  {view === "grid" ? (
                    <>
                      <div className="astra-tiles">
                        {results.map((project, i) => (
                          <button key={project.id} onClick={() => open(project)} style={{ animationDelay: `${query ? 0 : i * 24}ms` }}>
                            <span className="astra-cover"><img src={artwork(project)} alt="" data-id={project.id} loading="lazy" /></span>
                            <strong>{project.name}</strong>
                            <small>{project.id} · {project.category}<span>★ {project.stars}</span></small>
                          </button>
                        ))}
                        {!results.length && <p role="status">没有匹配的项目。<button onClick={() => setQuery("")}>查看全部</button></p>}
                      </div>
                      <a className="astra-pipeline" href="#/studio" title="进入设计工坊">
                        Prompt → layout → type → color → motion → ship<span> · 86K ★</span>
                      </a>
                    </>
                  ) : (
                    <>
                      <Deck item={item} select={select} open={open} wide={wide} />
                      <button className="astra-tour astra-mono" onClick={play} title="播放交互演示 (Space)">
                        BROWSE · INSTALL · PROMPT · SHIP <span>▷</span>
                      </button>
                    </>
                  )}
                </>
              )}
            </motion.section>
          </AnimatePresence>
        </main>
        <nav className="astra-nav" aria-label="设计分类">
          <div ref={navigation}>{tabs.map((tab) => (
            <button key={tab} aria-pressed={category === tab} onClick={() => {
              if (tab === "Everything") {
                setQuery("");
                setView(view === "grid" ? "deck" : "grid");
              } else {
                const first = catalog.findIndex((project) => project.category === tab);
                const inGroup = tab === category || (tab === "UI" && view === "deck" && !index);
                select(inGroup && catalog[index + 1]?.category === tab ? index + 1 : first);
              }
            }}>
              {category === tab && <motion.i layoutId="astra-tab" transition={{ type: "spring", bounce: 0.13, duration: 0.32 }} />}
              <span>{tab}</span>
            </button>
          ))}</div>
          <output>{query && view === "grid" ? `${results.length} / 20` : `${item.id} / 40`}</output>
        </nav>
      </div>
    </div>
  );
}
