import { useEffect, useState } from "react";
import { samplePrompts } from "../studio/generate";
import { readRoute, routeIds, routeMeta, type RouteId } from "../studio/routes";
import { useStudio } from "../studio/store";
import {
  ColorPage,
  CreditsPage,
  ExportPage,
  IconsPage,
  LayoutPage,
  MotionPage,
  PatternPage,
  ShotsPage,
  StagePage,
  StudioHome,
  TypePage,
} from "./Pages";
import { Button } from "./ui";

/** 顶栏、提示和分区导航。主内容按哈希切换。 */
export function Shell() {
  const { spec, message, regenerate } = useStudio();
  const [route, setRoute] = useState<RouteId>(() => readRoute());
  const [draft, setDraft] = useState(spec.prompt);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    setDraft(spec.prompt);
  }, [spec.prompt]);

  useEffect(() => {
    document.title = `${routeMeta[route].label} · 设计工坊`;
  }, [route]);

  return (
    <>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/mona-sans@5.3.1/wght.css" />
      {[400, 600, 700].map((weight) => (
        <link key={weight} rel="stylesheet" href={`https://cdn.jsdelivr.net/npm/@fontsource/maple-mono@5.3.1/latin-${weight}.css`} />
      ))}
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/departure-mono@5.2.2/latin-400.css" />
      <a className="skip-link" href="#studio-main">
        跳到主内容
      </a>
      <header className="border-b border-[#E6E4D9] bg-paper/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">
              <a href="#/studio">设计工坊</a>
            </h1>
            <p className="text-sm text-muted">{routeMeta[route].title}</p>
          </div>
          <a href="#" className="text-sm text-link">← Astra 6.3</a>
        </div>
        <form
          className="mx-auto max-w-6xl px-4 pb-4"
          onSubmit={(event) => {
            event.preventDefault();
            regenerate(draft);
          }}
        >
          <label htmlFor="prompt" className="mb-1.5 block text-sm font-medium">
            设计提示
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <textarea
              id="prompt"
              data-testid="prompt"
              className="min-h-16 flex-1 rounded-2xl border border-[#DAD8CE] bg-[#FFFCF0] px-3 py-2 text-sm"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  regenerate(draft);
                }
              }}
            />
            <Button tone="ink" type="submit" data-testid="generate">
              生成方案
            </Button>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto" aria-label="示例提示">
            {samplePrompts.map((prompt) => (
              <button
                key={prompt.label}
                type="button"
                className="shrink-0 rounded-full border border-[#DAD8CE] bg-wash px-3 py-1 text-xs"
                onClick={() => {
                  setDraft(prompt.text);
                  regenerate(prompt.text);
                }}
              >
                {prompt.label}
              </button>
            ))}
          </div>
        </form>
      </header>
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-4 md:grid-cols-[9.5rem_minmax(0,1fr)]">
        <nav aria-label="工坊分区" className="flex gap-1 overflow-x-auto md:flex-col">
          {routeIds.map((id) => (
            <a
              key={id}
              href={`#/${id}`}
              aria-current={route === id ? "page" : undefined}
              className={
                route === id
                  ? "shrink-0 rounded-full bg-ink px-3 py-2 text-sm text-paper"
                  : "shrink-0 rounded-full px-3 py-2 text-sm text-ink hover:bg-[#E6E4D9]"
              }
            >
              {routeMeta[id].label}
            </a>
          ))}
        </nav>
        <main id="studio-main">
          <p className="mb-4 text-sm text-muted" data-testid="status" aria-live="polite">
            {message}
          </p>
          <Page route={route} />
        </main>
      </div>
    </>
  );
}

/** 按当前哈希渲染一个分区。 */
function Page({ route }: { route: RouteId }) {
  switch (route) {
    case "layout":
      return <LayoutPage />;
    case "type":
      return <TypePage />;
    case "color":
      return <ColorPage />;
    case "pattern":
      return <PatternPage />;
    case "motion":
      return <MotionPage />;
    case "icons":
      return <IconsPage />;
    case "stage":
      return <StagePage />;
    case "shots":
      return <ShotsPage />;
    case "export":
      return <ExportPage />;
    case "credits":
      return <CreditsPage />;
    case "studio":
    default:
      return <StudioHome />;
  }
}
