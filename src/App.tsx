import { MotionConfig } from "motion/react";
import { Shell } from "./components/Shell";
import { StudioProvider } from "./studio/store";

/** 整站共用一份方案，并跟随系统的减少动效设置。 */
export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StudioProvider>
        <Shell />
      </StudioProvider>
    </MotionConfig>
  );
}
