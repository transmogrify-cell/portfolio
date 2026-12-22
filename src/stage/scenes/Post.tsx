import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { damp, lerp } from "@/lib/base";
import { useSky } from "@/sky/store";
import { lazy, seg } from "../act";
import { ball, build, C, cyl, lathe, rbox, ring, solid } from "../kit";
import { mat, sign } from "../materials";
import { Robot, type RobotHandle } from "../robot";
import type { Slot } from "../slots";
import { pine } from "../toys/a";
import { Lights } from "./ToyScene";

const FLOOR = -1.35;
/** A red pillar letter box, the kind that still stands on Indian streets. */
const pillar = lazy(() =>
  build([
    { g: lathe([[0.0001, 0], [0.62, 0], [0.64, 0.03], [0.64, 0.2], [0.6, 0.24], [0.55, 0.26], [0.0001, 0.26]], 56), c: "#221E5E" },
    { g: cyl(0.52, 1.75, 56, 0.03), c: "#F0263C", p: [0, 1.12, 0] },
    { g: ring(0.525, 0.035, Math.PI * 2, 12, 64), c: "#FF5468", p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0] },
    { g: ring(0.525, 0.035, Math.PI * 2, 12, 64), c: "#FF5468", p: [0, 1.9, 0], r: [Math.PI / 2, 0, 0] },
    { g: lathe([[0.0001, 0.34], [0.12, 0.335], [0.3, 0.27], [0.5, 0.13], [0.62, 0.05], [0.65, 0.01], [0.62, -0.03], [0.5, -0.05], [0.0001, -0.05]], 56), c: "#F0263C", p: [0, 2.04, 0] },
    { g: ball(0.075, 20, 14), c: C.yellow, p: [0, 2.42, 0] },
  ]),
);
const mouth = lazy(() => build([{ g: rbox(0.6, 0.13, 0.1, 0.05), c: "#FF5468" }, { g: rbox(0.5, 0.055, 0.06, 0.02, 2), c: "#14123A", p: [0, -0.005, 0.035] }]));
const lid = lazy(() => build([{ g: rbox(0.64, 0.05, 0.16, 0.02, 2), c: "#D3152B" }]));
const envelope = lazy(() => {
  const flap = new THREE.Shape();
  flap.moveTo(-0.29, 0);
  flap.lineTo(0.29, 0);
  flap.lineTo(0, -0.2);
  flap.closePath();
  return build([{ g: rbox(0.62, 0.4, 0.04, 0.02, 2), c: "#FFFFFF" }, { g: solid(flap, 0.012, 0.004), c: "#DCE4FF", p: [0, 0.19, 0.026] }, { g: ball(0.05, 18, 12), c: C.coral, p: [0, 0.0, 0.03], s: [1, 1, 0.4] }]);
});
const floorGeo = lazy(() =>
  build([
    { g: cyl(2.15, 0.26, 80, 0.1), c: "#FFFFFF", p: [0, FLOOR - 0.13, 0], s: [1, 1, 0.66] },
    { g: cyl(2.18, 0.2, 80, 0.06), c: "#3A2BFF", p: [0, FLOOR - 0.33, 0], s: [1, 1, 0.66] },
    { g: ring(2.17, 0.045, Math.PI * 2, 12, 90), c: C.lime, p: [0, FLOOR - 0.23, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.66, 1] },
    { g: ball(0.42, 26, 16), c: "#FFFFFF", p: [-0.98, FLOOR + 0.02, -0.55], s: [1.4, 0.55, 1] },
    { g: ball(0.34, 26, 16), c: "#FFFFFF", p: [1.32, FLOOR + 0.02, -0.5], s: [1.4, 0.6, 1] },
  ]),
);
const plate = lazy(() => new THREE.MeshBasicMaterial({ map: sign("पत्र", { w: 190, h: 104, bg: "#FFFFFF", fg: "#C40F28", size: 66, weight: 800, round: 16 }), transparent: true, toneMapped: false }));

/** The letter box swallows an envelope each time you copy the address, and the robot waves. */
export function Post({ slot }: { slot: Slot }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const g = useRef<THREE.Group>(null);
  const env = useRef<THREE.Mesh>(null);
  const flap = useRef<THREE.Mesh>(null);
  const box = useRef<THREE.Group>(null);
  const handle = useRef<RobotHandle>(null);
  const st = useRef({ send: -1, wave: 1.2, sent: 0 });
  const curved = useMemo(() => {
    const p = new THREE.CylinderGeometry(0.527, 0.527, 0.3, 24, 1, true, -0.52, 1.04);
    return p;
  }, []);
  useEffect(() => {
    slot.live.send = () => {
      st.current.send = 0;
      handle.current?.play("Jump", "Idle");
    };
  }, [slot]);
  useFrame((s, d) => {
    const l = slot.live;
    if (l.visible === false) return;
    const dt = Math.min(d, 0.05);
    const o = st.current;
    const still = !useSky.getState().motion;
    const t = useSky.getState().motion ? s.clock.elapsedTime : 2;
    camera.fov = 30;
    camera.position.set(0, 0.55, 8.1 / Math.min(1, camera.aspect / 0.95));
    camera.lookAt(0, -0.12, 0);
    camera.updateProjectionMatrix();
    g.current!.rotation.y = damp(g.current!.rotation.y, -0.16 + (l.over ? l.px * 0.3 : 0), 5, dt);
    g.current!.rotation.x = damp(g.current!.rotation.x, l.over ? -l.py * 0.08 : 0, 5, dt);
    if (o.send >= 0) o.send += dt;
    const u = o.send;
    const e = env.current!;
    const rest = Math.sin(t * 1.4) * 0.05;
    if (u < 0 || u > 2.6) {
      if (u > 2.6) o.send = -1;
      e.position.set(-1.34, 0.62 + rest, 0.6);
      e.rotation.set(0.05, 0.42, -0.14 + Math.sin(t * 1.1) * 0.04);
      e.scale.setScalar(damp(e.scale.x, 1, 6, dt));
    } else {
      const a = seg(u, 0, 0.75);
      const b = seg(u, 0.8, 1.15);
      e.position.set(lerp(-1.34, 0.45, a), lerp(0.62, FLOOR + 1.72, a) + Math.sin(a * Math.PI) * 0.6, lerp(0.6, 1.0, a) - b * 0.62);
      e.rotation.set(lerp(0.05, -Math.PI / 2 + 0.05, seg(u, 0.35, 0.78)), lerp(0.42, 0, a), 0);
      e.scale.setScalar(Math.max(0.001, 0.86 * (1 - seg(u, 1.05, 1.2))));
    }
    const open = u >= 0 ? seg(u, 0.6, 0.8) * (1 - seg(u, 1.15, 1.4)) : 0;
    flap.current!.rotation.x = -open * 1.1;
    const gulp = u >= 0 ? Math.max(0, 1 - Math.abs(u - 1.25) * 6) : 0;
    box.current!.scale.set(1 + gulp * 0.05, 1 - gulp * 0.045, 1 + gulp * 0.05);
    if (!still && t > o.wave && handle.current && o.send < 0) {
      o.wave = t + 5.5;
      handle.current.play("Wave", "Idle");
    }
  });
  return (
    <>
      <Lights size={2.6} />
      <group ref={g}>
        <mesh geometry={floorGeo()} material={mat.clean} receiveShadow castShadow />
        <group ref={box} position={[0.45, FLOOR, 0]}>
          <mesh geometry={pillar()} material={mat.toy} castShadow receiveShadow />
          <mesh geometry={mouth()} material={mat.clean} position={[0, 1.7, 0.5]} />
          <mesh ref={flap} geometry={lid()} material={mat.clean} position={[0, 1.79, 0.53]} />
          <mesh geometry={curved} material={plate()} position={[0, 1.2, 0]} />
        </group>
        <group position={[-0.72, FLOOR, 0.42]} rotation-y={0.26}>
          <Robot handle={handle} scale={1.22} visible={() => slot.live.visible !== false} />
        </group>
        <mesh ref={env} geometry={envelope()} material={mat.clean} castShadow />
        {[[1.5, -0.35, 1.35], [-1.6, -0.45, 1.1], [1.15, -0.95, 0.95]].map(([x, z, k], i) => <mesh key={i} geometry={pine()} material={mat.toy} position={[x, FLOOR - 0.02, z]} scale={k} castShadow receiveShadow />)}
      </group>
    </>
  );
}
