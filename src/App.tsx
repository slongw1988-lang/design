import { MotionConfig } from "motion/react";
import { lazy, Suspense, useSyncExternalStore } from "react";
import { Gallery } from "./gallery/Gallery";
import { StudioProvider } from "./studio/store";

const Shell = lazy(() => import("./components/Shell").then(({ Shell }) => ({ default: Shell })));

/** 监听原工坊的哈希导航，保留深链接以及浏览器的前进、后退。 */
function observeRoute(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

/** 整站共用一份方案，并跟随系统的减少动效设置。 */
export function App() {
  const studio = useSyncExternalStore(observeRoute, () => Boolean(location.hash));
  return (
    <MotionConfig reducedMotion="user">
      <StudioProvider>
        {studio ? (
          <Suspense fallback={<p role="status">正在打开设计工坊…</p>}>
            <Shell />
          </Suspense>
        ) : <Gallery />}
      </StudioProvider>
    </MotionConfig>
  );
}
