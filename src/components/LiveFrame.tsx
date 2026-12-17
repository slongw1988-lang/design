import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { CountUp } from "./CountUp";
import { IconMorph } from "./IconMorph";
import { fontFaces } from "../studio/fonts";
import { inkOn } from "../studio/flexoki";
import { entranceFor } from "../studio/motion";
import type { StudioSpec } from "../studio/types";

type FrameProps = {
  spec: StudioSpec;
  playId: number;
};

/** 把方案上的纸色、主色和图案收成画布能直接用的样式。 */
function patternVars(spec: StudioSpec): CSSProperties {
  return {
    "--pattern-paper": spec.paper,
    "--pattern-ink": spec.ink,
    "--pattern-a": spec.accent,
    "--pattern-b": spec.accent2,
    fontFamily: fontFaces[spec.font].css,
    fontWeight: spec.fontWeight,
    color: spec.ink,
  } as CSSProperties;
}

/** 当前方案的那一帧。版式五选一，字体和颜料都从方案来。 */
export function LiveFrame({ spec, playId }: FrameProps) {
  const entrance = entranceFor(spec.motion);
  return (
    <article
      data-testid="live-frame"
      data-font={spec.font}
      data-paper={spec.paper}
      data-accent={spec.accent}
      data-layout={spec.layout}
      className="studio-pattern overflow-hidden rounded-3xl border border-[#DAD8CE]"
      data-pattern={spec.pattern}
      style={patternVars(spec)}
    >
      <motion.div key={playId} {...entrance}>
        <FrameBody spec={spec} playId={playId} />
      </motion.div>
    </article>
  );
}

/** 按版式挑一块结构。内容都是方案里的标题和要点。 */
function FrameBody({ spec, playId }: FrameProps) {
  if (spec.layout === "split") return <SplitFrame spec={spec} playId={playId} />;
  if (spec.layout === "editorial") return <EditorialFrame spec={spec} />;
  if (spec.layout === "stack") return <StackFrame spec={spec} />;
  if (spec.layout === "hero") return <HeroFrame spec={spec} />;
  return <BentoFrame spec={spec} playId={playId} />;
}

/** 便当格：大标题占两格，旁边是数字、图标和三个要点。 */
function BentoFrame({ spec, playId }: FrameProps) {
  const onAccent = inkOn(spec.accent);
  return (
    <div className="grid gap-3 p-3 sm:p-5 md:grid-cols-4">
      <div
        className="rounded-2xl p-5 md:col-span-2 md:row-span-2"
        style={{ background: spec.dark ? "#282726" : "#FFFCF0" }}
      >
        <p className="text-xs tracking-[0.18em]" style={{ color: spec.muted }}>
          {spec.eyebrow}
        </p>
        <h2 data-testid="frame-title" className="mt-3 text-3xl leading-tight sm:text-4xl">
          {spec.headline}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6" style={{ color: spec.muted }}>
          {spec.subhead}
        </p>
      </div>
      <div className="rounded-2xl p-4" style={{ background: spec.accent, color: onAccent }}>
        <p className="text-4xl">
          <CountUp key={playId} to={spec.stat} />
        </p>
        <p className="mt-1 text-sm">{spec.statLabel}</p>
      </div>
      <div
        className="flex items-center justify-center rounded-2xl"
        style={{ background: spec.dark ? "#282726" : "#FFFCF0", color: spec.accent }}
      >
        <IconMorph icon={spec.icon} size={36} label={spec.icon} />
      </div>
      {spec.points.map((point) => (
        <div
          key={point}
          className="rounded-2xl px-4 py-3 text-sm leading-6 md:last:col-span-2"
          style={{ background: spec.dark ? "#282726" : "#FFFCF0" }}
        >
          {point}
        </div>
      ))}
    </div>
  );
}

/** 左右分屏。一边是文字，一边是主色和要点。 */
function SplitFrame({ spec, playId }: FrameProps) {
  return (
    <div className="grid min-h-[440px] md:grid-cols-2">
      <div className="flex flex-col justify-between p-6 sm:p-8" style={{ background: spec.paper }}>
        <div>
          <p className="text-xs tracking-[0.18em]" style={{ color: spec.muted }}>
            {spec.eyebrow}
          </p>
          <h2 data-testid="frame-title" className="mt-4 text-4xl leading-tight">
            {spec.headline}
          </h2>
          <p className="mt-4 text-sm leading-6" style={{ color: spec.muted }}>
            {spec.subhead}
          </p>
        </div>
        <SpringButton label={spec.cta} accent={spec.accent} />
      </div>
      <div className="flex flex-col justify-between p-6 sm:p-8" style={{ background: spec.accent, color: inkOn(spec.accent) }}>
        <div className="flex items-center justify-between">
          <p className="text-5xl">
            <CountUp key={playId} to={spec.stat} />
          </p>
          <IconMorph icon={spec.icon} size={40} label={spec.icon} />
        </div>
        <ul className="space-y-3 text-sm">
          {spec.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 杂志栏：大标题，下面分成导语和要点。 */
function EditorialFrame({ spec }: { spec: StudioSpec }) {
  return (
    <div className="p-6 sm:p-10" style={{ background: spec.paper }}>
      <p className="text-xs tracking-[0.22em]" style={{ color: spec.muted }}>
        {spec.eyebrow}
      </p>
      <h2 data-testid="frame-title" className="mt-6 max-w-3xl text-4xl leading-[1.05] sm:text-6xl">
        {spec.headline}
      </h2>
      <div className="mt-8 grid gap-8 border-t pt-6 md:grid-cols-2" style={{ borderColor: spec.muted }}>
        <p className="text-sm leading-7" style={{ color: spec.muted }}>
          {spec.subhead}
        </p>
        <ol className="space-y-4 text-sm leading-6">
          {spec.points.map((point, index) => (
            <li key={point} className="grid grid-cols-[2rem_1fr] gap-2">
              <span style={{ color: spec.accent }}>0{index + 1}</span>
              <span>{point}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** 纵向清单。每一行比上一行晚一点出现。 */
function StackFrame({ spec }: { spec: StudioSpec }) {
  return (
    <div className="mx-auto max-w-xl p-6 sm:p-8">
      <p className="text-xs tracking-[0.18em]" style={{ color: spec.muted }}>
        {spec.eyebrow}
      </p>
      <h2 data-testid="frame-title" className="mt-3 text-4xl">
        {spec.headline}
      </h2>
      <p className="mt-3 text-sm leading-6" style={{ color: spec.muted }}>
        {spec.subhead}
      </p>
      <ol className="mt-6 space-y-3">
        {spec.points.map((point, index) => (
          <motion.li
            key={point}
            className="rounded-2xl border px-4 py-3 text-sm"
            style={{ borderColor: spec.dark ? "#403E3C" : "#DAD8CE", background: spec.dark ? "#282726" : "#FFFCF0" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 * index, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {point}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/** 首屏：大字、一条循环走马灯，和一枚按下会先缩一下的按钮。 */
function HeroFrame({ spec }: { spec: StudioSpec }) {
  const copies = [0, 1];
  return (
    <div className="px-6 py-10 text-center sm:px-10">
      <p className="text-xs tracking-[0.2em]" style={{ color: spec.muted }}>
        {spec.eyebrow}
      </p>
      <h2 data-testid="frame-title" className="mx-auto mt-4 max-w-3xl text-4xl leading-tight sm:text-6xl">
        {spec.headline}
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-6" style={{ color: spec.muted }}>
        {spec.subhead}
      </p>
      <div className="mt-8 overflow-hidden border-y" style={{ borderColor: spec.dark ? "#403E3C" : "#DAD8CE" }}>
        <motion.div
          className="flex w-max gap-10 py-3 text-sm"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        >
          {copies.map((copy) => (
            <span key={copy} className="flex gap-10">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={`${copy}-${index}`}>{spec.productName}</span>
              ))}
            </span>
          ))}
        </motion.div>
      </div>
      <div className="mt-8">
        <SpringButton label={spec.cta} accent={spec.accent} />
      </div>
    </div>
  );
}

/** 按下先缩到 0.96，松开再弹回去。这是预备动作，不是装饰抖动。 */
function SpringButton({ label, accent }: { label: string; accent: string }) {
  return (
    <motion.button
      type="button"
      className="inline-flex min-h-11 items-center rounded-full px-5 text-sm font-medium"
      style={{ background: accent, color: inkOn(accent) }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 22 }}
    >
      {label}
    </motion.button>
  );
}
