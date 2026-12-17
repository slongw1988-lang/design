import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { easeOut } from "../studio/motion";
import { CountUp } from "./CountUp";

/** 一张样张。重播只重挂载这一格，不惊动旁边。 */
function DemoCard({
  name,
  principle,
  children,
}: {
  name: string;
  principle: string;
  children: (nonce: number) => ReactNode;
}) {
  const [nonce, setNonce] = useState(0);
  return (
    <article className="flex flex-col rounded-2xl border border-[#DAD8CE] bg-paper p-3">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium">{name}</h3>
          <p className="text-xs leading-5 text-muted">{principle}</p>
        </div>
        <button type="button" className="text-xs text-link underline" onClick={() => setNonce((value) => value + 1)}>
          重播
        </button>
      </div>
      <div className="relative h-28 overflow-hidden rounded-xl bg-wash">{children(nonce)}</div>
    </article>
  );
}

/** 缓出升起。离散出现用减速，不用线性。 */
function Rise({ nonce }: { nonce: number }) {
  return (
    <motion.div
      key={nonce}
      className="absolute left-4 top-8 h-12 w-12 rounded-2xl bg-[#DA702C]"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: easeOut }}
    />
  );
}

/** 弹簧过冲后落定。 */
function Overshoot({ nonce }: { nonce: number }) {
  return (
    <motion.div
      key={nonce}
      className="absolute left-4 top-8 h-12 w-12 rounded-full bg-[#205EA6]"
      initial={{ x: 0 }}
      animate={{ x: 140 }}
      transition={{ type: "spring", stiffness: 420, damping: 12 }}
    />
  );
}

/** 先向反方向让一下，再完成主动作。 */
function Anticipation({ nonce }: { nonce: number }) {
  return (
    <motion.div
      key={nonce}
      className="absolute left-8 top-8 h-12 w-16 rounded-xl bg-[#66800B]"
      initial={{ x: 0 }}
      animate={{ x: [0, -12, 120] }}
      transition={{ duration: 0.7, times: [0, 0.25, 1], ease: easeOut }}
    />
  );
}

/** 主块先走，拖尾用更软的弹簧跟着。 */
function FollowThrough() {
  const x = useMotionValue(0);
  const trail = useSpring(x, { stiffness: 120, damping: 16, mass: 0.8 });
  useEffect(() => {
    const controls = animate(x, [8, 150, 8], { duration: 1.8, repeat: Infinity, ease: "easeInOut" });
    return () => controls.stop();
  }, [x]);
  return (
    <>
      <motion.span className="absolute top-6 h-8 w-8 rounded-full bg-[#AF3029]" style={{ x }} />
      <motion.span className="absolute top-16 h-5 w-5 rounded-full bg-[#DA702C]" style={{ x: trail }} />
    </>
  );
}

/** 挤压和拉伸同时发生，体积看起来还在。 */
function Squash({ nonce }: { nonce: number }) {
  return (
    <motion.div
      key={nonce}
      className="absolute left-1/2 top-8 h-12 w-12 -translate-x-1/2 rounded-full bg-[#5E409D]"
      initial={{ scaleX: 1, scaleY: 1 }}
      animate={{ scaleX: [1, 1.25, 0.85, 1], scaleY: [1, 0.75, 1.15, 1] }}
      transition={{ duration: 0.8, ease: easeOut }}
    />
  );
}

/** 位移走一条拱起的弧，而不是斜线。 */
function ArcMotion() {
  const t = useMotionValue(0);
  const x = useTransform(t, [0, 0.5, 1], [12, 90, 170]);
  const y = useTransform(t, [0, 0.5, 1], [64, 16, 64]);
  useEffect(() => {
    const controls = animate(t, 1, { duration: 1.1, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" });
    return () => controls.stop();
  }, [t]);
  return <motion.span className="absolute h-6 w-6 rounded-full bg-[#24837B]" style={{ x, y }} />;
}

/** 三个块错开 70ms，不要一起动。 */
function Stagger({ nonce }: { nonce: number }) {
  return (
    <div key={nonce} className="flex h-full items-center gap-2 px-4">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="h-10 w-10 rounded-xl bg-[#BC5215]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.07, duration: 0.4, ease: easeOut }}
        />
      ))}
    </div>
  );
}

/** 卡片先动，影子晚一拍，作为次要动作。 */
function Secondary({ nonce }: { nonce: number }) {
  return (
    <div key={nonce} className="absolute left-8 top-6">
      <motion.div
        className="h-10 w-16 rounded-xl bg-[#100F0F]"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: easeOut }}
      />
      <motion.div
        className="mt-2 h-2 w-12 rounded-full bg-[#100F0F]/30"
        initial={{ scaleX: 0.4, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.12, duration: 0.4, ease: easeOut }}
      />
    </div>
  );
}

/** 背景里很慢的呼吸，不抢主内容。 */
function Ambient() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="absolute left-6 top-6 h-16 w-16 rounded-full bg-[#D0A215]/70"
      animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

/** 用裁切把内容从下方揭开。 */
function MaskReveal({ nonce }: { nonce: number }) {
  return (
    <motion.div
      key={nonce}
      className="absolute inset-4 rounded-xl bg-[#3AA99F]"
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 0.7, ease: easeOut }}
    />
  );
}

/** 从左侧擦进画面。 */
function Wipe({ nonce }: { nonce: number }) {
  return (
    <motion.div
      key={nonce}
      className="absolute inset-y-4 left-4 w-40 rounded-xl bg-[#8B7EC8]"
      initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 0.65, ease: easeOut }}
    />
  );
}

/** 沿路径把描边画出来。 */
function PathDraw({ nonce }: { nonce: number }) {
  return (
    <svg key={nonce} viewBox="0 0 160 80" className="h-full w-full">
      <motion.path
        d="M16 56 C 40 16, 70 16, 80 40 S 120 72, 146 28"
        fill="none"
        stroke="#AF3029"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: easeOut }}
      />
    </svg>
  );
}

/** 词语逐个落到节拍上。 */
function Kinetic({ nonce }: { nonce: number }) {
  const words = ["少", "说", "一点"];
  return (
    <p key={nonce} className="flex h-full items-center gap-2 px-4 text-2xl">
      {words.map((word, index) => (
        <motion.span
          key={word}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 * index, duration: 0.35, ease: easeOut }}
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

/** 下三分：名字先滑入，细线随后长出来。 */
function LowerThird({ nonce }: { nonce: number }) {
  return (
    <div key={nonce} className="absolute bottom-4 left-3 right-3">
      <motion.div
        className="bg-[#100F0F] px-3 py-2 text-[#FFFCF0]"
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: easeOut }}
      >
        <p className="text-sm">设计工坊</p>
        <p className="text-xs text-[#CECDC3]">本地推演</p>
      </motion.div>
      <motion.div
        className="mt-1 h-0.5 origin-left bg-[#DA702C]"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.15, duration: 0.45, ease: easeOut }}
      />
    </div>
  );
}

/** 柱状图从底部长出来，数值是固定的。 */
function Bars({ nonce }: { nonce: number }) {
  const heights = ["45%", "72%", "58%", "86%"];
  return (
    <div key={nonce} className="flex h-full items-end gap-2 px-4 pb-3">
      {heights.map((height, index) => (
        <motion.span
          key={height}
          className="w-6 origin-bottom rounded-t bg-[#205EA6]"
          style={{ height }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: index * 0.06, duration: 0.5, ease: easeOut }}
        />
      ))}
    </div>
  );
}

/** 信息图计数。 */
function StatCard({ nonce }: { nonce: number }) {
  return (
    <div key={nonce} className="flex h-full flex-col justify-center px-4">
      <p className="text-3xl text-[#BC5215]">
        <CountUp to={128} />
      </p>
      <p className="text-xs text-muted">本周到访</p>
    </div>
  );
}

/** 连续滚动只用于走马灯这种没有起止的运动。 */
function Marquee() {
  return (
    <div className="flex h-full items-center overflow-hidden">
      <motion.div
        className="flex w-max gap-6 px-4 text-sm"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      >
        <span>版式 · 字体 · 色彩 · 动效 · 交付 · </span>
        <span>版式 · 字体 · 色彩 · 动效 · 交付 · </span>
      </motion.div>
    </div>
  );
}

/** motion-skills 里和网页工坊相关的一组样张，不是那 56 项技能的成片。 */
export function MotionGallery() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <DemoCard name="缓出进入" principle="出现用减速，线性只留给循环">
        {(nonce) => <Rise nonce={nonce} />}
      </DemoCard>
      <DemoCard name="过冲" principle="弹簧越过目标再回来">
        {(nonce) => <Overshoot nonce={nonce} />}
      </DemoCard>
      <DemoCard name="预备" principle="主动作之前先反向让一下">
        {(nonce) => <Anticipation nonce={nonce} />}
      </DemoCard>
      <DemoCard name="跟随" principle="拖尾比主体更软">
        {() => <FollowThrough />}
      </DemoCard>
      <DemoCard name="挤压拉伸" principle="快的时候变长，落地时变扁">
        {(nonce) => <Squash nonce={nonce} />}
      </DemoCard>
      <DemoCard name="弧线" principle="位移走拱线">
        {() => <ArcMotion />}
      </DemoCard>
      <DemoCard name="错峰" principle="相邻项间隔约 70ms">
        {(nonce) => <Stagger nonce={nonce} />}
      </DemoCard>
      <DemoCard name="次要动作" principle="影子晚于主体">
        {(nonce) => <Secondary nonce={nonce} />}
      </DemoCard>
      <DemoCard name="环境" principle="很慢，不要求被看见">
        {() => <Ambient />}
      </DemoCard>
      <DemoCard name="遮罩" principle="从裁切里揭开">
        {(nonce) => <MaskReveal nonce={nonce} />}
      </DemoCard>
      <DemoCard name="擦除" principle="横向把面打开">
        {(nonce) => <Wipe nonce={nonce} />}
      </DemoCard>
      <DemoCard name="描边" principle="路径长度从 0 到 1">
        {(nonce) => <PathDraw nonce={nonce} />}
      </DemoCard>
      <DemoCard name="动能字幕" principle="词按顺序落地">
        {(nonce) => <Kinetic nonce={nonce} />}
      </DemoCard>
      <DemoCard name="下三分" principle="名字先入，细线后长">
        {(nonce) => <LowerThird nonce={nonce} />}
      </DemoCard>
      <DemoCard name="图表" principle="柱从底部长出">
        {(nonce) => <Bars nonce={nonce} />}
      </DemoCard>
      <DemoCard name="信息图" principle="一个数，缓出到终点">
        {(nonce) => <StatCard nonce={nonce} />}
      </DemoCard>
      <DemoCard name="走马灯" principle="循环才用线性">
        {() => <Marquee />}
      </DemoCard>
    </div>
  );
}
