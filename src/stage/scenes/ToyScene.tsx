import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ToyId } from "@/content/projects";
import { damp } from "@/lib/base";
import { useSky } from "@/sky/store";
import type { Slot } from "../slots";
import { toys } from "../toys";

const lite = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;

let blob: THREE.CanvasTexture | null = null;
/** Soft round shadow, shared by everything that stands on a floor. */
export function shadowTexture() {
  if (blob) return blob;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const m = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  m.addColorStop(0, "rgba(255,255,255,1)");
  m.addColorStop(0.45, "rgba(255,255,255,.5)");
  m.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = m;
  g.fillRect(0, 0, 128, 128);
  return (blob = new THREE.CanvasTexture(c));
}

/** Warm key light, a blue edge on the left, and an edge in the scene's own colour on the right. */
export function Lights({ size = 2.2, map = 1024, tint = "#FF3D9A" }: { size?: number; map?: number; tint?: string }) {
  return (
    <>
      <hemisphereLight args={["#aab4ff", tint, 0.34]} />
      <directionalLight
        position={[2.6, 5, 4]}
        intensity={2.1}
        color="#ffeeda"
        castShadow={!lite}
        shadow-mapSize={[map, map]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.025}
        shadow-camera-left={-size}
        shadow-camera-right={size}
        shadow-camera-top={size}
        shadow-camera-bottom={-size}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
      />
      <directionalLight position={[-4, 1.6, -2.4]} intensity={2.4} color="#2fb4ff" />
      <directionalLight position={[4, 0.8, -3]} intensity={2.2} color={tint} />
    </>
  );
}

/** One project toy in its own box: it leans toward the pointer and can be spun by dragging. */
export function ToyScene({ slot }: { slot: Slot }) {
  const { toy, shade = "#0b0833", tint, zoom = 1, lift = 0, noFloor = false } = slot.props as { toy: ToyId; shade?: string; tint?: string; zoom?: number; lift?: number; noFloor?: boolean };
  const Toy = toys[toy];
  const g = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const spin = useRef({ x: 0, y: 0 });
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: shadowTexture(), color: shade, transparent: true, opacity: 0.6, depthWrite: false }), [shade]);
  useFrame((s, d) => {
    const l = slot.live;
    if (l.visible === false) return;
    const dt = Math.min(d, 0.05);
    const still = !useSky.getState().motion;
    const portrait = Math.min(1, camera.aspect);
    camera.fov = 26;
    camera.position.set(0, 0.55, 7.4 / zoom / (0.45 + 0.55 * portrait));
    camera.lookAt(0, 0.02 - lift, 0);
    camera.updateProjectionMatrix();
    const t = s.clock.elapsedTime;
    const drag = (l.spin as number) ?? 0;
    spin.current.y = damp(spin.current.y, (l.over ? l.px * 0.42 : 0) + drag, 5, dt);
    spin.current.x = damp(spin.current.x, l.over ? l.py * -0.16 : 0, 5, dt);
    const o = g.current!;
    o.rotation.set(spin.current.x, spin.current.y, 0);
    o.position.y = still ? 0 : Math.sin(t * 0.9 + slot.el.offsetTop) * 0.03;
    const goal = l.act ? 1.06 : 1;
    o.scale.setScalar(damp(o.scale.x, goal, 6, dt));
  });
  return (
    <>
      <Lights tint={tint} />
      <group ref={g}>
        <Toy live={slot.live} />
      </group>
      {!noFloor && <mesh position={[0, -1.04, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.3, 2.0, 1]} material={mat}>
        <planeGeometry />
      </mesh>}
    </>
  );
}
