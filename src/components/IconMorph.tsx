import { ArrowRight, Menu, Play, Plus, Search, X, type IconNode } from "lucide";
import { MorphIcon, type IconInput } from "morphicons/react";
import type { IconId } from "../studio/types";

const icons: Record<IconId, IconNode> = {
  menu: Menu,
  close: X,
  play: Play,
  arrow: ArrowRight,
  plus: Plus,
  search: Search,
};

/** 取出某个图标的路径数据，交给 morphicons。 */
export function iconNode(id: IconId): IconInput {
  return icons[id];
}

type IconMorphProps = {
  icon: IconId;
  size?: number;
  label?: string;
  spring?: "snappy" | "smooth" | "bouncy";
};

/** 用 morphicons 的弹簧，把当前图标变成下一个。 */
export function IconMorph({ icon, size = 28, label, spring = "snappy" }: IconMorphProps) {
  return (
    <MorphIcon
      icon={iconNode(icon)}
      size={size}
      strokeWidth={1.75}
      spring={spring}
      reducedMotion="user"
      label={label}
      color="currentColor"
    />
  );
}
