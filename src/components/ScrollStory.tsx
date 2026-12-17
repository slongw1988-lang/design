import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { StudioSpec } from "../studio/types";

/** 滚动驱动的一节。进度条、背景大字和三张章节跟着同一根滚动轴走。 */
export function ScrollStory({ spec, tall = false }: { spec: StudioSpec; tall?: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.08, 1]);
  const drift = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const first = useTransform(scrollYProgress, [0, 0.2, 0.34], [1, 1, 0]);
  const second = useTransform(scrollYProgress, [0.26, 0.4, 0.6, 0.72], [0, 1, 1, 0]);
  const third = useTransform(scrollYProgress, [0.64, 0.8, 1], [0, 1, 1]);
  const opacities = [first, second, third];

  if (reduce) {
    return (
      <section aria-label="滚动章节" className="space-y-3">
        {spec.points.map((point, index) => (
          <article key={point} className="rounded-3xl border border-[#DAD8CE] bg-paper p-6">
            <p className="text-xs text-muted">0{index + 1}</p>
            <h3 className="mt-2 text-2xl">{point}</h3>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section
      ref={ref}
      aria-label="滚动章节"
      data-testid="scroll-story"
      style={{ height: tall ? "220vh" : "180vh" }}
    >
      <div className="sticky top-3 flex h-[70vh] min-h-[420px] items-center">
        <div className="relative w-full overflow-hidden rounded-3xl border border-[#DAD8CE] bg-paper p-6 sm:p-10">
          <motion.div className="h-1 origin-left rounded-full" style={{ scaleX, background: spec.accent }} />
          <motion.p
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-10 text-5xl text-ink/10 sm:text-7xl"
            style={{ y: drift, fontFamily: "inherit" }}
          >
            {spec.productName}
          </motion.p>
          <div className="relative mt-8 min-h-[240px]">
            {spec.points.map((point, index) => (
              <motion.article key={point} className="absolute inset-0" style={{ opacity: opacities[index] }}>
                <p className="text-xs tracking-[0.18em] text-muted">0{index + 1} / 03</p>
                <h3 className="mt-3 max-w-xl text-3xl leading-tight sm:text-5xl">{point}</h3>
                <p className="mt-4 max-w-lg text-sm leading-6 text-muted">{spec.subhead}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
