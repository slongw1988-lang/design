import type { TargetAndTransition, Transition } from "motion/react";
import type { MotionId } from "./types";

export const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

type Entrance = {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
};

/** 画布入场只动变换和透明度，遮罩用 clip-path，范围锁在帧里面。 */
export function entranceFor(id: MotionId): Entrance {
  switch (id) {
    case "mask":
      return {
        initial: { clipPath: "inset(100% 0% 0% 0%)" },
        animate: { clipPath: "inset(0% 0% 0% 0%)" },
        transition: { duration: 0.7, ease: easeOut },
      };
    case "wipe":
      return {
        initial: { clipPath: "inset(0% 100% 0% 0%)" },
        animate: { clipPath: "inset(0% 0% 0% 0%)" },
        transition: { duration: 0.65, ease: easeOut },
      };
    case "pop":
      return {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        transition: { type: "spring", stiffness: 420, damping: 24 },
      };
    case "overshoot":
      return {
        initial: { opacity: 0, y: 28 },
        animate: { opacity: 1, y: 0 },
        transition: { type: "spring", stiffness: 520, damping: 14 },
      };
    case "rise":
    default:
      return {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.55, ease: easeOut },
      };
  }
}
