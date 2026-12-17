import { mixPaint, mixRgb, paintRamp } from "../studio/color";
import { flexokiHue, hueLabel, hueOrder, inkOn, type HueName } from "../studio/flexoki";
import { useStudio } from "../studio/store";
import { Button } from "./ui";

/** 改两种颜料和配比，并把光谱混合写回主色。 */
function applyMix(
  patch: (partial: { colorA: string; colorB: string; mixT: number; accent: string; accent2: string }) => void,
  colorA: string,
  colorB: string,
  mixT: number,
) {
  const accent = mixPaint(colorA, colorB, mixT);
  const accent2 = mixPaint(colorA, colorB, mixT > 0.5 ? Math.max(0, mixT - 0.28) : Math.min(1, mixT + 0.28));
  patch({ colorA, colorB, mixT, accent, accent2 });
}

/** Flexoki 色相按钮。A 用 400，B 用 600，避免两支颜料完全一样。 */
function HueRow({
  label,
  step,
  value,
  onPick,
}: {
  label: string;
  step: 400 | 600;
  value: string;
  onPick: (hex: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {hueOrder.map((hue) => {
        const hex = flexokiHue[hue][step];
        const pressed = hex.toUpperCase() === value.toUpperCase();
        return (
          <button
            key={hue}
            type="button"
            aria-pressed={pressed}
            aria-label={`${label} ${hueLabel[hue]}`}
            onClick={() => onPick(hex)}
            className="h-9 w-9 rounded-full border"
            style={{
              background: hex,
              borderColor: pressed ? "#100F0F" : "transparent",
              outline: pressed ? "2px solid #FFFCF0" : undefined,
              outlineOffset: pressed ? -4 : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

/** 光谱混合器。紧凑模式给工坊侧栏，完整模式再铺出色票。 */
export function ColorMixer({ detailed = false }: { detailed?: boolean }) {
  const { spec, patch } = useStudio();
  const spectral = mixPaint(spec.colorA, spec.colorB, spec.mixT);
  const rgb = mixRgb(spec.colorA, spec.colorB, spec.mixT);
  const ramp = detailed ? paintRamp(spec.colorA, spec.colorB, 7) : [];

  return (
    <div className="space-y-3">
      <HueRow
        label="颜料 A"
        step={400}
        value={spec.colorA}
        onPick={(colorA) => applyMix(patch, colorA, spec.colorB, spec.mixT)}
      />
      <HueRow
        label="颜料 B"
        step={600}
        value={spec.colorB}
        onPick={(colorB) => applyMix(patch, spec.colorA, colorB, spec.mixT)}
      />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">配比 {Math.round(spec.mixT * 100)}</span>
        <input
          data-testid="mix"
          className="w-full accent-[#205EA6]"
          type="range"
          min={0}
          max={100}
          value={Math.round(spec.mixT * 100)}
          onChange={(event) => applyMix(patch, spec.colorA, spec.colorB, Number(event.target.value) / 100)}
        />
      </label>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <Swatch name="光谱" hex={spectral} />
        <Swatch name="RGB" hex={rgb} />
      </div>
      <Button
        onClick={() => applyMix(patch, flexokiHue.yellow[400], flexokiHue.blue[600], 0.5)}
      >
        黄加蓝
      </Button>
      {detailed ? (
        <>
          <p className="text-xs leading-5 text-muted">
            黄和蓝在 RGB 里发灰，按颜料混合会偏绿。上面两块是同一种配比。
          </p>
          <div className="grid grid-cols-7 overflow-hidden rounded-xl" aria-hidden="true">
            {ramp.map((hex) => (
              <span key={hex} className="h-10" style={{ background: hex }} />
            ))}
          </div>
          <FlexokiBoard onPick={(hex) => applyMix(patch, hex, spec.colorB, spec.mixT)} />
        </>
      ) : null}
    </div>
  );
}

/** 一块颜色和它的名字，字色按亮度翻转。 */
function Swatch({ name, hex }: { name: string; hex: string }) {
  return (
    <div className="rounded-xl px-2 py-3" style={{ background: hex, color: inkOn(hex) }}>
      <p>{name}</p>
      <p className="mt-1 font-mono text-[11px]">{hex}</p>
    </div>
  );
}

/** 八个色相的关键档，点一下就当成颜料 A。 */
function FlexokiBoard({ onPick }: { onPick: (hex: string) => void }) {
  const steps = [100, 300, 500, 700, 900] as const;
  return (
    <div className="space-y-1">
      {hueOrder.map((hue) => (
        <div key={hue} className="grid grid-cols-[3rem_1fr] items-center gap-2">
          <span className="text-xs">{hueLabel[hue as HueName]}</span>
          <div className="grid grid-cols-5 overflow-hidden rounded-lg">
            {steps.map((step) => (
              <button
                key={step}
                type="button"
                className="h-8"
                style={{ background: flexokiHue[hue][step] }}
                aria-label={`${hueLabel[hue]} ${step}`}
                onClick={() => onPick(flexokiHue[hue][step])}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
