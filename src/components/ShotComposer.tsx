import { useEffect, useRef } from "react";
import { downloadBlob } from "../studio/download";
import { emojiAssets, loadEmoji, paintShot, prepareShotFonts, shotHeight, shotWidth } from "../studio/screenshot";
import { useStudio } from "../studio/store";
import type { EmojiId, ShotAlign } from "../studio/types";
import { emojiLabel, shotAlignLabel } from "../studio/types";
import { Button, controlClass, Field, Segmented } from "./ui";

/** 设备框里的画布就是将要导出的那张 1290×2796。 */
export function ShotComposer({ compact = false }: { compact?: boolean }) {
  const { spec, patch, note } = useStudio();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancel = false;
    const paint = async () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      canvas.width = shotWidth;
      canvas.height = shotHeight;
      const emoji = await loadEmoji(spec.shot.emoji);
      await prepareShotFonts(spec);
      if (cancel) return;
      paintShot(ctx, spec, emoji);
    };
    void paint();
    return () => {
      cancel = true;
    };
  }, [spec]);

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        note("截图没能导出。若贴纸跨域失败，刷新后再试。");
        return;
      }
      downloadBlob(blob, `${spec.productName}-app-store.png`);
      note("已下载 1290×2796 的 PNG。");
    }, "image/png");
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="mx-auto w-[300px] rounded-[2rem] bg-ink p-3 shadow-xl">
        <div className="relative overflow-hidden rounded-[1.4rem] bg-paper">
          <span className="absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-ink/80" />
          <canvas
            ref={canvasRef}
            data-testid="shot-canvas"
            className="block h-auto w-full"
            aria-label="App Store 截图预览"
          />
        </div>
      </div>
      <div className="space-y-4">
        <p className="text-sm leading-6 text-muted">
          预览和下载是同一块画布。尺寸 1290×2796，对应 6.7 英寸截图。
        </p>
        <Button tone="ink" onClick={save} data-testid="download-shot">
          下载 PNG
        </Button>
        {compact ? null : (
          <div className="grid gap-3">
            <Field label="眉题">
              <input
                className={controlClass}
                value={spec.shot.kicker}
                onChange={(event) => patch({ shot: { ...spec.shot, kicker: event.target.value } })}
              />
            </Field>
            <Field label="标题">
              <input
                className={controlClass}
                value={spec.shot.title}
                onChange={(event) => patch({ shot: { ...spec.shot, title: event.target.value } })}
              />
            </Field>
            <Field label="副题">
              <input
                className={controlClass}
                value={spec.shot.subtitle}
                onChange={(event) => patch({ shot: { ...spec.shot, subtitle: event.target.value } })}
              />
            </Field>
            <Segmented
              label="文案位置"
              value={spec.shot.align}
              options={(Object.keys(shotAlignLabel) as ShotAlign[]).map((id) => ({
                id,
                label: shotAlignLabel[id],
              }))}
              onChange={(align) => patch({ shot: { ...spec.shot, align } })}
            />
            <div role="group" aria-label="贴纸" className="flex flex-wrap gap-2">
              {(Object.keys(emojiAssets) as EmojiId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={spec.shot.emoji === id}
                  onClick={() => patch({ shot: { ...spec.shot, emoji: id } })}
                  className="overflow-hidden rounded-2xl border border-[#DAD8CE] bg-paper p-1"
                >
                  <img src={emojiAssets[id].src} alt={emojiLabel[id]} className="h-14 w-14 object-contain" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
