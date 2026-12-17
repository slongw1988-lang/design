import { AnimatePresence, motion } from "motion/react";
import { lazy, Suspense, useState, type CSSProperties } from "react";
import { credits } from "../studio/credits";
import { buildDocument, buildSnippet, describeFrame } from "../studio/export-code";
import { fontFaces, clampWeight } from "../studio/fonts";
import { copyText, downloadText } from "../studio/download";
import { useStudio } from "../studio/store";
import type { FontId, IconId, LayoutId, MotionId, PatternId, StudioSpec } from "../studio/types";
import { iconLabel, layoutLabel, motionLabel, patternLabel } from "../studio/types";
import { ColorMixer } from "./ColorMixer";
import { IconMorph, iconNode } from "./IconMorph";
import { LiveFrame } from "./LiveFrame";
import { MotionGallery } from "./MotionGallery";
import { ProceduralCanvas } from "./ProceduralCanvas";
import { ScrollStory } from "./ScrollStory";
import { ShotComposer } from "./ShotComposer";
import { WebGLVeil } from "./WebGLVeil";
import { Button, Segmented } from "./ui";
import { MorphIcon } from "morphicons/react";

const ThreeStage = lazy(() =>
  import("./ThreeStage").then((mod) => ({ default: mod.ThreeStage })),
);

/** 三维舞台单独成包，避免 Three.js 堵住首屏脚本。 */
function StageSlot({ spec, tall = false }: { spec: StudioSpec; tall?: boolean }) {
  return (
    <Suspense
      fallback={
        <p className="rounded-3xl border border-[#DAD8CE] bg-paper p-4 text-sm">舞台加载中。</p>
      }
    >
      <ThreeStage spec={spec} tall={tall} />
    </Suspense>
  );
}

/** 工坊首页：提示的结果、滚动、罩层、程序动画、舞台和截图接在同一条流里。 */
export function StudioHome() {
  const { spec, playId } = useStudio();
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="order-2 space-y-6 xl:order-1">
        <section aria-label="推演" className="grid gap-2 sm:grid-cols-2">
          {spec.rationale.map((line, index) => (
            <p key={line} className="rounded-2xl border border-[#DAD8CE] bg-paper p-3 text-sm leading-6">
              <span className="mb-1 block text-xs text-muted">0{index + 1}</span>
              {line}
            </p>
          ))}
        </section>
        <LiveFrame spec={spec} playId={playId} />
        <ScrollStory spec={spec} />
        <div className="grid gap-4 lg:grid-cols-2">
          <WebGLVeil spec={spec} />
          <ProceduralCanvas spec={spec} />
        </div>
        <StageSlot spec={spec} />
        <section aria-label="截图预览" className="rounded-3xl border border-[#DAD8CE] bg-paper p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg">截图</h2>
            <a className="text-sm text-link underline" href="#/shots">
              打开截图台
            </a>
          </div>
          <ShotComposer compact />
        </section>
      </div>
      <Inspector />
    </div>
  );
}

/** 首页右侧的调节。字体、颜料、图案和图标都会写回同一份方案。 */
function Inspector() {
  const { spec, patch, replay } = useStudio();
  const weights = fontFaces[spec.font].weights;
  return (
    <aside className="order-1 space-y-5 rounded-3xl border border-[#DAD8CE] bg-paper p-4 xl:sticky xl:top-4 xl:order-2 xl:max-h-[calc(100vh-2rem)] xl:overflow-auto">
      <section>
        <h2 className="mb-2 text-sm">版式</h2>
        <Segmented
          label="版式"
          value={spec.layout}
          options={(Object.keys(layoutLabel) as LayoutId[]).map((id) => ({ id, label: layoutLabel[id] }))}
          onChange={(layout) => patch({ layout })}
        />
      </section>
      <section>
        <h2 className="mb-2 text-sm">字体</h2>
        <Segmented
          label="字体"
          value={spec.font}
          options={(Object.keys(fontFaces) as FontId[]).map((id) => ({ id, label: fontFaces[id].label }))}
          onChange={(font) => patch({ font, fontWeight: clampWeight(font, spec.fontWeight) })}
        />
        {weights.length > 1 ? (
          <label className="mt-3 block text-sm">
            <span className="mb-1 block">字重 {spec.fontWeight}</span>
            <input
              data-testid="weight"
              className="w-full accent-[#205EA6]"
              type="range"
              min={weights[0]}
              max={weights[weights.length - 1]}
              step={50}
              value={spec.fontWeight}
              onChange={(event) => patch({ fontWeight: clampWeight(spec.font, Number(event.target.value)) })}
            />
          </label>
        ) : (
          <p className="mt-2 text-xs text-muted">这套字体只有 400。</p>
        )}
      </section>
      <section>
        <h2 className="mb-2 text-sm">颜料</h2>
        <ColorMixer />
      </section>
      <section>
        <h2 className="mb-2 text-sm">图案</h2>
        <Segmented
          label="图案"
          value={spec.pattern}
          options={(Object.keys(patternLabel) as PatternId[]).map((id) => ({ id, label: patternLabel[id] }))}
          onChange={(pattern) => patch({ pattern })}
        />
      </section>
      <section>
        <h2 className="mb-2 text-sm">入场</h2>
        <Segmented
          label="入场"
          value={spec.motion}
          options={(Object.keys(motionLabel) as MotionId[]).map((id) => ({ id, label: motionLabel[id] }))}
          onChange={(motion) => patch({ motion })}
        />
        <Button className="mt-3" onClick={replay} data-testid="replay">
          重播入场
        </Button>
      </section>
      <section>
        <h2 className="mb-2 text-sm">图标</h2>
        <div className="mb-2 text-[#BC5215]">
          <IconMorph icon={spec.icon} size={32} label={iconLabel[spec.icon]} />
        </div>
        <Segmented
          label="图标"
          value={spec.icon}
          options={(Object.keys(iconLabel) as IconId[]).map((id) => ({ id, label: iconLabel[id] }))}
          onChange={(icon) => patch({ icon })}
        />
      </section>
    </aside>
  );
}

/** 版式页：五块版式，加上弹簧按钮、胶囊和折叠。 */
export function LayoutPage() {
  const { spec, playId, patch } = useStudio();
  return (
    <div className="space-y-6">
      <Segmented
        label="版式"
        value={spec.layout}
        options={(Object.keys(layoutLabel) as LayoutId[]).map((id) => ({ id, label: layoutLabel[id] }))}
        onChange={(layout) => patch({ layout })}
      />
      <LiveFrame spec={spec} playId={playId} />
      <SmoothBits />
    </div>
  );
}

/** SmoothUI 那类控件的独立实现：按下缩一下、胶囊滑动、小块折叠。 */
function SmoothBits() {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  const tabs = ["纸色", "主色", "墨色"];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <article className="rounded-2xl border border-[#DAD8CE] bg-paper p-4">
        <h2 className="text-sm">弹簧按钮</h2>
        <motion.button
          type="button"
          className="mt-4 min-h-11 rounded-full bg-ink px-4 text-sm text-paper"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 500, damping: 22 }}
        >
          按下看看
        </motion.button>
      </article>
      <article className="rounded-2xl border border-[#DAD8CE] bg-paper p-4">
        <h2 className="text-sm">胶囊</h2>
        <div className="relative mt-4 flex rounded-full bg-wash p-1" role="tablist" aria-label="示例分段">
          {tabs.map((item, index) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={tab === index}
              className="relative z-10 min-h-10 flex-1 text-sm"
              onClick={() => setTab(index)}
            >
              {tab === index ? (
                <motion.span layoutId="smooth-pill" className="absolute inset-0 rounded-full bg-ink" />
              ) : null}
              <span className={tab === index ? "relative text-paper" : "relative"}>{item}</span>
            </button>
          ))}
        </div>
      </article>
      <article className="rounded-2xl border border-[#DAD8CE] bg-paper p-4">
        <h2 className="text-sm">折叠</h2>
        <button
          type="button"
          className="mt-3 text-sm underline"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "收起说明" : "展开说明"}
        </button>
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="fold"
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              style={{ overflow: "hidden" }}
            >
              <p className="pt-2 text-sm leading-6 text-muted">高度从 0 到内容本身。这块很小，所以可以动画高度。</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </article>
    </div>
  );
}

/** 三套字体的大字样张。拉丁字母能看出区别，中文说明走系统黑体。 */
export function TypePage() {
  const { spec, patch } = useStudio();
  return (
    <div className="space-y-4">
      {(Object.keys(fontFaces) as FontId[]).map((id) => {
        const face = fontFaces[id];
        const active = spec.font === id;
        return (
          <article key={id} className="rounded-3xl border border-[#DAD8CE] bg-paper p-5" style={{ fontFamily: face.css }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg" style={{ fontFamily: "var(--font-sans)" }}>
                {face.label}
              </h2>
              <Button
                tone={active ? "ink" : "paper"}
                data-testid={`font-${id}`}
                onClick={() => patch({ font: id, fontWeight: clampWeight(id, spec.fontWeight) })}
              >
                {active ? "使用中" : "用到画布"}
              </Button>
            </div>
            <p className="mt-4 text-5xl leading-none sm:text-7xl" style={{ fontWeight: clampWeight(id, 650) }}>
              Aa 工坊
            </p>
            <p className="mt-4 text-lg">The quick brown fox jumps over 13 lazy dogs.</p>
            <p className="mt-2 text-sm leading-6" style={{ fontFamily: "var(--font-sans)", fontWeight: 400 }}>
              {face.note} 中文这句话用来确认缺字时仍然可读：少说一点，把纸色留下来。
            </p>
          </article>
        );
      })}
    </div>
  );
}

/** 色票和混合器。 */
export function ColorPage() {
  return (
    <div className="rounded-3xl border border-[#DAD8CE] bg-paper p-4 sm:p-6">
      <ColorMixer detailed />
    </div>
  );
}

/** 十种图案，点一下就铺到当前帧。 */
export function PatternPage() {
  const { spec, patch } = useStudio();
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {(Object.keys(patternLabel) as PatternId[]).map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={spec.pattern === id}
          onClick={() => patch({ pattern: id })}
          className="overflow-hidden rounded-2xl border border-[#DAD8CE] text-left"
        >
          <span
            className="studio-pattern block h-28"
            data-pattern={id}
            style={
              {
                "--pattern-paper": spec.paper,
                "--pattern-ink": spec.ink,
                "--pattern-a": spec.accent,
                "--pattern-b": spec.accent2,
              } as CSSProperties
            }
          />
          <span className="block bg-paper px-3 py-2 text-sm">{patternLabel[id]}</span>
        </button>
      ))}
    </div>
  );
}

/** 动效页把样张、滚动、罩层和程序动画放在一起。 */
export function MotionPage() {
  const { spec } = useStudio();
  return (
    <div className="space-y-8">
      <p className="max-w-2xl text-sm leading-6 text-muted">
        上游 motion-skills 约有 56 项技能，分布在 19 个包里，多数是成片流程。下面是能在网页里直接看的一组：原理、字幕、图表、下三分。滚动章节在样张下面。
      </p>
      <MotionGallery />
      <ScrollStory spec={spec} tall />
      <div className="grid gap-4 lg:grid-cols-2">
        <WebGLVeil spec={spec} />
        <ProceduralCanvas spec={spec} />
      </div>
    </div>
  );
}

/** 图标页：点选会弹簧过渡，滑杆则直接驱动进度。 */
export function IconsPage() {
  const { spec, patch } = useStudio();
  const [from, setFrom] = useState<IconId>("menu");
  const [to, setTo] = useState<IconId>("close");
  const [progress, setProgress] = useState(40);
  const ids = Object.keys(iconLabel) as IconId[];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-3xl border border-[#DAD8CE] bg-paper p-6">
        <h2 className="text-lg">点一个，它会变成下一个</h2>
        <div className="mt-6 flex justify-center text-[#100F0F]">
          <IconMorph icon={spec.icon} size={96} label={iconLabel[spec.icon]} spring="bouncy" />
        </div>
        <div className="mt-6">
          <Segmented
            label="目标图标"
            value={spec.icon}
            options={ids.map((id) => ({ id, label: iconLabel[id] }))}
            onChange={(icon) => patch({ icon })}
          />
        </div>
      </section>
      <section className="rounded-3xl border border-[#DAD8CE] bg-paper p-6">
        <h2 className="text-lg">用手拖这段形变</h2>
        <div className="mt-6 flex justify-center">
          <MorphIcon from={iconNode(from)} to={iconNode(to)} progress={progress / 100} size={96} strokeWidth={1.75} />
        </div>
        <div className="mt-6 space-y-3">
          <Segmented label="起点" value={from} options={ids.map((id) => ({ id, label: iconLabel[id] }))} onChange={setFrom} />
          <Segmented label="终点" value={to} options={ids.map((id) => ({ id, label: iconLabel[id] }))} onChange={setTo} />
          <label className="block text-sm">
            <span className="mb-1 block">进度 {progress}</span>
            <input
              className="w-full accent-[#205EA6]"
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(event) => setProgress(Number(event.target.value))}
            />
          </label>
        </div>
      </section>
    </div>
  );
}

/** 三维页用更高的舞台。 */
export function StagePage() {
  const { spec } = useStudio();
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm leading-6 text-muted">
        粘土体块、四档机位、点选后用按钮推移。提示里的「球、环、方块、杯、锥、晶体」会换掉默认静物。这里没有角色绑定，也没有把镜头交出去做视频。
      </p>
      <StageSlot spec={spec} tall />
    </div>
  );
}

/** 截图台。 */
export function ShotsPage() {
  return <ShotComposer />;
}

/** 帧属性和 Tailwind 导出。 */
export function ExportPage() {
  const { spec, note } = useStudio();
  const snippet = buildSnippet(spec);
  const rows = describeFrame(spec);
  const copy = async () => {
    const ok = await copyText(snippet);
    note(ok ? "已复制 Tailwind 片段。" : "剪贴板不可用，请改用下载。");
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <dl className="rounded-3xl border border-[#DAD8CE] bg-paper p-4">
        {rows.map((row) => (
          <div key={row.label} className="border-b border-[#E6E4D9] py-2 last:border-b-0">
            <dt className="text-xs text-muted">{row.label}</dt>
            <dd className="text-sm">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <Button tone="ink" onClick={() => void copy()} data-testid="copy-code">
            复制片段
          </Button>
          <Button onClick={() => downloadText(buildDocument(spec), `${spec.productName}.html`)}>下载 HTML</Button>
        </div>
        <pre
          data-testid="export-code"
          className="overflow-auto rounded-3xl border border-[#DAD8CE] bg-[#1C1B1A] p-4 text-xs leading-5 text-[#F2F0E5]"
        >
          {snippet}
        </pre>
      </div>
    </div>
  );
}

/** 署名页。每条写清许可证，以及是直接用了库，还是按能力重写。 */
export function CreditsPage() {
  return (
    <div className="grid gap-3">
      {credits.map((item) => (
        <article key={item.repo} className="rounded-3xl border border-[#DAD8CE] bg-paper p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg">{item.name}</h2>
            <p className="text-xs text-muted">
              {item.license} · {item.mode}
            </p>
          </div>
          <p className="mt-2 text-sm leading-6">{item.note}</p>
          <a className="mt-2 inline-block text-sm text-link underline" href={item.url}>
            {item.repo}
          </a>
        </article>
      ))}
    </div>
  );
}
