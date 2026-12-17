import type { CameraId, SceneItem, SceneKind } from "./types";

/** 粘土舞台上的空位，新增体块时按顺序占用。 */
export const sceneSlots: Array<[number, number]> = [
  [-1.05, 0.2],
  [0.95, -0.05],
  [0.05, 0.75],
  [-0.45, -0.75],
  [1.25, 0.7],
];

export const cameraPresets: Record<CameraId, [number, number, number]> = {
  front: [0, 1.45, 4.9],
  threeQuarter: [2.85, 1.9, 3.55],
  top: [0.12, 5.3, 0.25],
  close: [1.2, 1.08, 2.4],
};

/** 按种类和缩放，把体块底面贴到台面上方。 */
export function blockRestY(kind: SceneKind, scale: number): number {
  const table = 0.02;
  switch (kind) {
    case "box":
      return table + (scale * 0.72) / 2;
    case "sphere":
      return table + scale * 0.42;
    case "cylinder":
      return table + (scale * 0.92) / 2;
    case "cone":
      return table + scale * 0.5;
    case "icosa":
      return table + scale * 0.4;
    case "torus":
      return table + scale * 0.12;
    default:
      return table + scale * 0.4;
  }
}

/** 在下一个空位放一块新的粘土。id 带时间戳，避免和生成结果撞车。 */
export function appendSceneItem(scene: SceneItem[], kind: SceneKind, color: string): SceneItem[] {
  const slot = sceneSlots[scene.length % sceneSlots.length] ?? [0, 0];
  const item: SceneItem = {
    id: `${kind}-${scene.length + 1}-${Date.now().toString(36)}`,
    kind,
    x: slot[0],
    z: slot[1],
    scale: 0.72,
    color,
    turn: scene.length * 0.35,
  };
  return [...scene, item];
}
