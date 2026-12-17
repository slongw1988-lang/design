import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import { generateSpec } from "./generate";
import type { StudioSpec } from "./types";

type StudioState = {
  spec: StudioSpec;
  playId: number;
  message: string;
};

type StudioAction =
  | { type: "patch"; partial: Partial<StudioSpec> }
  | { type: "replace"; spec: StudioSpec }
  | { type: "replay" }
  | { type: "note"; message: string };

type StudioApi = StudioState & {
  patch: (partial: Partial<StudioSpec>) => void;
  regenerate: (prompt: string) => void;
  replay: () => void;
  note: (message: string) => void;
};

const StudioContext = createContext<StudioApi | null>(null);

/** 把局部修改叠到当前方案上，未提到的字段保持原样。 */
function reduceStudio(state: StudioState, action: StudioAction): StudioState {
  switch (action.type) {
    case "patch":
      return { ...state, spec: { ...state.spec, ...action.partial } };
    case "replace":
      return {
        spec: action.spec,
        playId: state.playId + 1,
        message: `已根据提示生成「${action.spec.productName}」。`,
      };
    case "replay":
      return { ...state, playId: state.playId + 1, message: "已重播画布动效。" };
    case "note":
      return { ...state, message: action.message };
    default:
      return state;
  }
}

/** 提供整间工坊共用的方案。生成是本地的，刷新后回到默认提示。 */
export function StudioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduceStudio, undefined, createInitial);
  const api = useMemo<StudioApi>(() => bindApi(state, dispatch), [state]);
  return <StudioContext.Provider value={api}>{children}</StudioContext.Provider>;
}

/** 首次进入时用默认提示摆好一张可看的帧。 */
function createInitial(): StudioState {
  return {
    spec: generateSpec(""),
    playId: 0,
    message: "工坊已就绪。写一句提示，或直接改右边的字体和颜色。",
  };
}

/** 把 dispatch 收成页面在用的几个动作。 */
function bindApi(state: StudioState, dispatch: Dispatch<StudioAction>): StudioApi {
  return {
    ...state,
    patch: (partial) => dispatch({ type: "patch", partial }),
    regenerate: (prompt) => {
      const next = prompt.trim();
      if (!next) {
        dispatch({ type: "note", message: "先写一句提示。" });
        return;
      }
      dispatch({ type: "replace", spec: generateSpec(next) });
    },
    replay: () => dispatch({ type: "replay" }),
    note: (message) => dispatch({ type: "note", message }),
  };
}

/** 读取工坊状态。必须放在 StudioProvider 里面。 */
export function useStudio(): StudioApi {
  const value = useContext(StudioContext);
  if (!value) throw new Error("useStudio 需要放在 StudioProvider 中");
  return value;
}
