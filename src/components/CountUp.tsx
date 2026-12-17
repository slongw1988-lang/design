import { animate } from "motion/react";
import { useEffect, useState } from "react";

/** 数字从 0 缓出到目标值。重播时靠 key 重新挂载。 */
export function CountUp({ to }: { to: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, to, {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [to]);

  return <span>{value}</span>;
}
