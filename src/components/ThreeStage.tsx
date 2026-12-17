import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Button, Segmented } from "./ui";
import { blockRestY, cameraPresets, appendSceneItem } from "../studio/scene";
import type { CameraId, SceneItem, SceneKind, StudioSpec } from "../studio/types";
import { cameraLabel, sceneLabel } from "../studio/types";
import { useStudio } from "../studio/store";

/** WebGL 舞台挂了也不要拖垮整页。 */
export class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <p role="alert" className="rounded-2xl border border-[#DAD8CE] bg-paper p-4 text-sm">
          这台设备没能启动三维舞台，其余工坊仍然可用。
        </p>
      );
    }
    return this.props.children;
  }
}

/** 机位切换时把相机缓动到预设，结束后把目标交回轨道控制。 */
function CameraRig({
  preset,
  onDone,
}: {
  preset: CameraId;
  onDone: () => void;
}) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null;
  const dest = useMemo(() => new Vector3(...cameraPresets[preset]), [preset]);
  const live = useRef(true);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    live.current = true;
  }, [dest]);

  useFrame(() => {
    if (!live.current) return;
    camera.position.lerp(dest, 0.14);
    camera.lookAt(0, 0.35, 0);
    const dx = camera.position.x - dest.x;
    const dy = camera.position.y - dest.y;
    const dz = camera.position.z - dest.z;
    if (dx * dx + dy * dy + dz * dz < 0.001) {
      camera.position.set(dest.x, dest.y, dest.z);
      camera.lookAt(0, 0.35, 0);
      if (controls) {
        controls.target.set(0, 0.35, 0);
        controls.update();
      }
      live.current = false;
      done.current();
    }
  });

  return null;
}

/** 按种类给出几何体。圆环放平，方块略扁，看起来像粘土块。 */
function BlockMesh({
  item,
  selected,
  onSelect,
}: {
  item: SceneItem;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const y = blockRestY(item.kind, item.scale);
  const rotation: [number, number, number] =
    item.kind === "torus" ? [Math.PI / 2, item.turn, 0] : [0, item.turn, 0];
  return (
    <mesh
      position={[item.x, y, item.z]}
      rotation={rotation}
      castShadow
      onClick={(event) => {
        event.stopPropagation();
        onSelect(item.id);
      }}
    >
      {item.kind === "box" ? <boxGeometry args={[item.scale, item.scale * 0.72, item.scale]} /> : null}
      {item.kind === "sphere" ? <sphereGeometry args={[item.scale * 0.42, 32, 24]} /> : null}
      {item.kind === "cylinder" ? <cylinderGeometry args={[item.scale * 0.34, item.scale * 0.34, item.scale * 0.92, 28]} /> : null}
      {item.kind === "cone" ? <coneGeometry args={[item.scale * 0.4, item.scale, 24]} /> : null}
      {item.kind === "icosa" ? <icosahedronGeometry args={[item.scale * 0.4, 0]} /> : null}
      {item.kind === "torus" ? <torusGeometry args={[item.scale * 0.34, item.scale * 0.12, 16, 32]} /> : null}
      <meshPhysicalMaterial
        color={item.color}
        roughness={0.62}
        metalness={0}
        sheen={0.85}
        sheenRoughness={0.55}
        sheenColor="#fff4e4"
        clearcoat={selected ? 0.35 : 0.12}
        clearcoatRoughness={0.4}
        emissive={selected ? item.color : "#000000"}
        emissiveIntensity={selected ? 0.18 : 0}
      />
    </mesh>
  );
}

/** 粘土静物。拖动旋转，点体块可以推移，机位有四档。 */
export function ThreeStage({ spec, tall = false }: { spec: StudioSpec; tall?: boolean }) {
  const { patch } = useStudio();
  const [selected, setSelected] = useState<string | null>(null);
  const [orbit, setOrbit] = useState(false);
  const kinds: SceneKind[] = ["box", "sphere", "cylinder", "torus", "cone", "icosa"];
  const current = spec.scene.find((item) => item.id === selected) ?? null;

  const updateItem = (id: string, partial: Partial<SceneItem>) => {
    patch({
      scene: spec.scene.map((item) => (item.id === id ? { ...item, ...partial } : item)),
    });
  };

  return (
    <div data-testid="stage" className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className={tall ? "h-[640px]" : "h-[420px]"}>
        <StageBoundary>
          <Canvas
            shadows
            dpr={[1, 1.6]}
            camera={{ position: cameraPresets[spec.camera], fov: 36 }}
            className="overflow-hidden rounded-3xl border border-[#DAD8CE]"
          >
            <color attach="background" args={["#F2F0E5"]} />
            <hemisphereLight args={["#FFFCF0", "#C6DDE8", 0.9]} />
            <ambientLight intensity={0.35} />
            <directionalLight
              position={[3.5, 6, 2.5]}
              intensity={1.45}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-far={20}
              shadow-camera-left={-5}
              shadow-camera-right={5}
              shadow-camera-top={5}
              shadow-camera-bottom={-5}
            />
            <directionalLight position={[-3, 2.2, -2]} intensity={0.35} />
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0, 0]}
              receiveShadow
              onClick={() => setSelected(null)}
            >
              <circleGeometry args={[14, 80]} />
              <meshStandardMaterial color="#E4E1D4" roughness={0.95} />
            </mesh>
            <ContactShadows position={[0, 0.02, 0]} opacity={0.32} scale={8} blur={2.2} far={2.4} />
            {spec.scene.map((item) => (
              <BlockMesh key={item.id} item={item} selected={item.id === selected} onSelect={setSelected} />
            ))}
            <CameraRig preset={spec.camera} onDone={() => setOrbit(true)} />
            <OrbitControls enabled={orbit} makeDefault enablePan={false} maxPolarAngle={Math.PI / 2.05} />
          </Canvas>
        </StageBoundary>
      </div>
      <div className="flex flex-col gap-3 rounded-3xl border border-[#DAD8CE] bg-paper p-4">
        <Segmented
          label="机位"
          value={spec.camera}
          options={(Object.keys(cameraLabel) as CameraId[]).map((id) => ({ id, label: cameraLabel[id] }))}
          onChange={(camera) => {
            setOrbit(false);
            patch({ camera });
          }}
        />
        <div className="flex flex-wrap gap-1" role="group" aria-label="添加体块">
          {kinds.map((kind) => (
            <Button
              key={kind}
              className="px-3"
              onClick={() => patch({ scene: appendSceneItem(spec.scene, kind, spec.accent) })}
            >
              {sceneLabel[kind]}
            </Button>
          ))}
        </div>
        {current ? (
          <div className="space-y-2 text-sm">
            <p>
              选中 {sceneLabel[current.kind]}
            </p>
            <div className="flex flex-wrap gap-1">
              <Button onClick={() => updateItem(current.id, { x: current.x - 0.2 })}>左</Button>
              <Button onClick={() => updateItem(current.id, { x: current.x + 0.2 })}>右</Button>
              <Button onClick={() => updateItem(current.id, { z: current.z - 0.2 })}>远</Button>
              <Button onClick={() => updateItem(current.id, { z: current.z + 0.2 })}>近</Button>
              <Button onClick={() => updateItem(current.id, { scale: Math.min(1.4, current.scale + 0.08) })}>更大</Button>
              <Button onClick={() => updateItem(current.id, { scale: Math.max(0.35, current.scale - 0.08) })}>更小</Button>
              <Button
                tone="ink"
                onClick={() => {
                  patch({ scene: spec.scene.filter((item) => item.id !== current.id) });
                  setSelected(null);
                }}
              >
                拿掉
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">点一个体块，再用方向按钮挪它。拖动画布可以转着看。</p>
        )}
      </div>
    </div>
  );
}
