import type { ButtonHTMLAttributes, ReactNode } from "react";

/** 拼 class，空值直接丢掉。 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const tones = {
  primary: "bg-[#205EA6] text-[#FFFCF0] hover:bg-[#1A4F8C]",
  ink: "bg-[#100F0F] text-[#FFFCF0] hover:bg-[#282726]",
  ghost: "bg-transparent text-[#100F0F] hover:bg-[#E6E4D9]",
  paper: "bg-paper text-ink hover:bg-[#E6E4D9]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: keyof typeof tones;
};

/** 工坊里的按钮。默认是纸色，主操作再用蓝色。 */
export function Button({ tone = "paper", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex min-h-11 items-center justify-center rounded-full border border-[#DAD8CE] px-4 text-sm font-medium transition-colors",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** 带可见名字的表单块，控件包在 label 里。 */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export const controlClass =
  "min-h-11 w-full rounded-xl border border-[#DAD8CE] bg-paper px-3 py-2 text-sm text-ink";

/** 一组互斥选项，当前项用 aria-pressed 标出来。 */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((option) => {
        const pressed = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(option.id)}
            className={cx(
              "min-h-10 rounded-full border px-3 text-sm",
              pressed ? "border-ink bg-ink text-paper" : "border-[#DAD8CE] bg-paper text-ink hover:bg-[#E6E4D9]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
