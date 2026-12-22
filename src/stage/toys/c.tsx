import { useMemo, useRef } from "react";
import * as THREE from "three";
import { lerp } from "@/lib/base";
import { lazy, pop, seg, useAct, type ToyProps } from "../act";
import { ball, build, C, cyl, rbox, ring, solid } from "../kit";
import { mat } from "../materials";

type V3 = [number, number, number];

/* ---------- SalaryPrediction: coins that grow with experience ---------- */
const STACK = [2, 4, 5, 7, 10];
const coin = lazy(() => build([{ g: cyl(0.25, 0.085, 36, 0.022), c: C.gold }, { g: cyl(0.17, 0.092, 30, 0.01), c: "#FFE17A" }]));
const coinBase = lazy(() => build([{ g: rbox(2.8, 0.16, 1.15, 0.08), c: C.white, p: [0, -0.92, 0] }, { g: rbox(2.4, 0.03, 0.07, 0.012, 1), c: "#FFE2A0", p: [0, -0.83, 0.42] }]));
const knob = lazy(() => build([{ g: cyl(0.11, 0.09, 28, 0.03), c: C.coral }]));
export function Coins({ live }: ToyProps) {
  const inst = useRef<THREE.InstancedMesh>(null);
  const kn = useRef<THREE.Mesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const total = STACK.reduce((a, b) => a + b, 0);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4.4;
    const slide = lerp(0.62, seg(u, 0.1, 2.3) * (1 - seg(u, 3.7, 4.3)), act);
    kn.current!.position.x = -1.1 + slide * 2.2;
    let n = 0;
    STACK.forEach((h, s) => {
      const grow = lerp(1, Math.min(1, Math.max(0, slide * 6 - s)), act);
      for (let i = 0; i < h; i++, n++) {
        const k = pop(grow * h - i, 0, 1);
        const drop = (1 - Math.min(1, k)) * 0.5;
        o.position.set(-1.06 + s * 0.53 + Math.sin(i * 7 + s) * 0.012, -0.795 + i * 0.09 + drop + (i === h - 1 ? Math.sin(t * 1.6 + s) * 0.012 : 0), -0.08 + Math.cos(i * 5 + s) * 0.012);
        o.rotation.set(0, i * 0.7, 0);
        o.scale.setScalar(Math.max(0.001, Math.min(1.08, k)));
        o.updateMatrix();
        inst.current!.setMatrixAt(n, o.matrix);
      }
    });
    inst.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group rotation={[0.22, -0.3, 0]} position={[0, 0.08, 0]}>
      <mesh geometry={coinBase()} material={mat.toy} receiveShadow castShadow />
      <instancedMesh ref={inst} args={[coin(), mat.clean, total]} castShadow receiveShadow frustumCulled={false} />
      <mesh ref={kn} geometry={knob()} material={mat.clean} position={[0, -0.8, 0.42]} castShadow />
    </group>
  );
}

/* ---------- Shopping trends: a bag full of bars ---------- */
const bag = lazy(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.62, -0.75);
  s.lineTo(0.62, -0.75);
  s.lineTo(0.72, 0.42);
  s.lineTo(-0.72, 0.42);
  s.closePath();
  const wall = (z: number) => ({ g: solid(s, 0.05, 0.02), c: C.pink, p: [0, -0.16, z] as V3 });
  return build([
    wall(0.3),
    wall(-0.3),
    { g: rbox(1.28, 0.06, 0.62, 0.02, 2), c: "#E03C8C", p: [0, -0.9, 0] },
    { g: rbox(0.05, 1.2, 0.6, 0.02, 2), c: "#F04E9C", p: [-0.68, -0.33, 0], r: [0, 0, 0.085] },
    { g: rbox(0.05, 1.2, 0.6, 0.02, 2), c: "#F04E9C", p: [0.68, -0.33, 0], r: [0, 0, -0.085] },
    { g: rbox(1.27, 0.24, 0.02, 0.01, 1), c: C.white, p: [0, -0.52, 0.345] },
    ...[0.33, -0.33].map((z) => ({ g: ring(0.28, 0.035, Math.PI, 10, 28), c: C.white, p: [0, 0.24, z] as V3 })),
  ]);
});
const bars = lazy(() => ["#4CD964", C.yellow, C.orange, C.sky].map((c) => { const g = build([{ g: rbox(0.24, 1, 0.32, 0.05), c }]); g.translate(0, 0.5, 0); return g; }));
export function Bag({ live }: ToyProps) {
  const b = useRef<(THREE.Mesh | null)[]>([]);
  const g = useRef<THREE.Group>(null);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4;
    g.current!.rotation.z = Math.sin(t * 1.1) * 0.02 + Math.sin(run * 12) * 0.03 * act * (1 - seg(u, 0.4, 0.9));
    b.current.forEach((m, i) => {
      const h = [1.15, 1.42, 1.28, 1.56][i] + Math.sin(t * 1.3 + i) * 0.03;
      const k = pop(u, 0.35 + i * 0.16, 0.9 + i * 0.16) * (1 - seg(u, 3.3, 3.8));
      m!.scale.y = lerp(h * 0.78, 0.75 + (h * 1.12 - 0.75) * k, act);
    });
  });
  return (
    <group rotation={[0.16, -0.36, 0]} position={[0, -0.08, 0]}>
      <group ref={g}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} ref={(m) => { b.current[i] = m; }} geometry={bars()[i]} material={mat.toy} position={[-0.42 + i * 0.28, -0.85, 0]} castShadow receiveShadow />
        ))}
        <mesh geometry={bag()} material={mat.toy} castShadow receiveShadow />
      </group>
    </group>
  );
}

/* ---------- EDA: the ship that misses the iceberg ---------- */
const hull = lazy(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.92, 0);
  s.quadraticCurveTo(-0.96, 0.17, -0.7, 0.2);
  s.lineTo(0.5, 0.2);
  s.quadraticCurveTo(0.86, 0.16, 1.05, 0);
  s.quadraticCurveTo(0.86, -0.16, 0.5, -0.2);
  s.lineTo(-0.7, -0.2);
  s.quadraticCurveTo(-0.96, -0.17, -0.92, 0);
  const layer = (d: number, c: string, y: number, k: number) => ({ g: solid(s, d, 0.03), c, p: [0, y, 0] as V3, r: [-Math.PI / 2, 0, 0] as V3, s: [k, k, 1] as V3 });
  return build([
    layer(0.12, "#D8362A", -0.12, 0.9),
    layer(0.2, "#17224F", 0.03, 0.97),
    layer(0.05, C.white, 0.16, 1),
    { g: rbox(1.16, 0.16, 0.3, 0.04), c: C.white, p: [-0.1, 0.28, 0] },
    { g: rbox(0.92, 0.13, 0.24, 0.04), c: "#FFF2DC", p: [-0.12, 0.42, 0] },
    ...Array.from({ length: 8 }, (_, i) => ({ g: ball(0.022, 8, 6), c: C.yellow, p: [-0.6 + i * 0.15, 0.04, 0.2] as V3 })),
    ...[0, 1, 2, 3].flatMap((i) => [
      { g: cyl(0.075, 0.34, 22, 0.015), c: C.orange, p: [-0.5 + i * 0.25, 0.63, 0] as V3, r: [0, 0, 0.12] as V3 },
      { g: cyl(0.078, 0.09, 22, 0.015), c: C.ink, p: [-0.515 + i * 0.25, 0.77, 0] as V3, r: [0, 0, 0.12] as V3 },
    ]),
  ]);
});
const sea = lazy(() => build([{ g: cyl(1.5, 0.2, 64, 0.06), c: "#2A9BFF", p: [0, -0.86, 0], s: [1, 1, 0.78] }, { g: ring(1.2, 0.022, 2.1, 8, 40), c: "#A9DBFF", p: [0, -0.752, 0], r: [-Math.PI / 2, 0, 0.5], s: [1, 0.78, 0.5] }, { g: ring(0.95, 0.018, 1.7, 8, 40), c: "#A9DBFF", p: [0, -0.752, 0], r: [-Math.PI / 2, 0, 3.4], s: [1, 0.78, 0.5] }]));
const berg = lazy(() => build([{ g: new THREE.IcosahedronGeometry(0.44, 1), c: "#EAF7FF", s: [1, 1.25, 0.9], r: [0.3, 0.4, 0.1] }, { g: new THREE.IcosahedronGeometry(0.27, 1), c: "#D3EEFF", p: [0.34, -0.12, 0.12], r: [0.7, 0, 0.3] }]));
const puff = lazy(() => build([{ g: ball(0.1, 14, 10), c: C.white }]));
export function Ship({ live }: ToyProps) {
  const ship = useRef<THREE.Group>(null);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const at = useRef(0.4);
  useAct(live, ({ t, dt, act }) => {
    at.current += dt * act * 1.15;
    const a = at.current;
    const x = Math.cos(a) * 0.86 * act;
    const z = lerp(0.24, 0.05 + Math.sin(a) * 0.62, act);
    ship.current!.position.set(lerp(-0.18, x, act), -0.62 + Math.sin(t * 1.7) * 0.03, z);
    ship.current!.rotation.set(Math.sin(t * 1.4) * 0.04, lerp(0.1, -a - Math.PI / 2, act), Math.sin(t * 1.7 + 1) * 0.03);
    puffs.current.forEach((p, i) => {
      const k = (t * 0.45 + i / 4) % 1;
      p!.position.set(-0.45 + (i % 2) * 0.25 - k * 0.5, 0.86 + k * 0.62, Math.sin(i * 3 + k * 4) * 0.05);
      p!.scale.setScalar(Math.max(0.001, (0.3 + k * 1.2) * Math.sin(k * Math.PI)));
    });
  });
  return (
    <group rotation={[0.26, -0.2, 0]} position={[0, 0.12, 0]}>
      <mesh geometry={sea()} material={mat.clean} receiveShadow castShadow />
      <mesh geometry={berg()} material={mat.flat} position={[0.08, -0.56, -0.1]} scale={0.7} castShadow receiveShadow />
      <group ref={ship} scale={0.78}>
        <mesh geometry={hull()} material={mat.toy} castShadow receiveShadow />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} ref={(m) => { puffs.current[i] = m; }} geometry={puff()} material={mat.clean} />
        ))}
      </group>
    </group>
  );
}

/* ---------- cs-funda: six subjects, six books ---------- */
const books = lazy(() =>
  [C.blue, C.coral, C.yellow, C.mint, C.violet, C.pink].map((c, i) => {
    const w = 1.42 - i * 0.05;
    return build([
      { g: rbox(w, 0.2, 1.02, 0.05), c },
      { g: rbox(w - 0.06, 0.13, 1.0, 0.01, 1), c: "#FFFDF4", p: [0.045, 0, 0] },
      { g: rbox(w, 0.036, 1.04, 0.017, 2), c, p: [0, 0.088, 0] },
      { g: rbox(w, 0.036, 1.04, 0.017, 2), c, p: [0, -0.088, 0] },
      { g: rbox(0.34, 0.012, 0.44, 0.005, 1), c: C.white, p: [0.08, 0.108, 0] },
      { g: rbox(0.07, 0.17, 1.035, 0.03, 2), c, p: [-w / 2 + 0.035, 0, 0] },
    ]);
  }),
);
export function Books({ live }: ToyProps) {
  const b = useRef<(THREE.Mesh | null)[]>([]);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4.4;
    const fan = act * seg(u, 0.05, 0.95) * (1 - seg(u, 3.4, 4.2));
    b.current.forEach((m, i) => {
      m!.position.set(Math.sin(i * 2.1) * 0.05, -0.84 + i * lerp(0.215, 0.3, fan) + Math.sin(t * 1.1 + i * 0.4) * 0.008 * i, 0);
      m!.rotation.y = lerp([0.1, -0.14, 0.22, -0.08, 0.16, -0.2][i], i * 1.05 + 0.1, fan);
    });
  });
  return (
    <group rotation={[0.3, -0.46, 0]} position={[0, 0.04, 0]}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} ref={(m) => { b.current[i] = m; }} geometry={books()[i]} material={i === 5 ? mat.toy : mat.clean} castShadow receiveShadow />
      ))}
    </group>
  );
}

/* ---------- AI Video Metadata: action ---------- */
const stripes = (w: number) => {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Shape();
    const x = -w / 2 + 0.06 + i * ((w - 0.1) / 6);
    s.moveTo(x, -0.085);
    s.lineTo(x + 0.13, -0.085);
    s.lineTo(x + 0.2, 0.085);
    s.lineTo(x + 0.07, 0.085);
    s.closePath();
    out.push({ g: solid(s, 0.155, 0), c: C.white });
  }
  return out;
};
const slate = lazy(() =>
  build([
    { g: rbox(1.76, 1.12, 0.14, 0.09), c: C.ink, p: [0, -0.28, 0] },
    { g: rbox(1.7, 0.2, 0.15, 0.05), c: "#2C2880", p: [0, 0.2, 0] },
    ...stripes(1.7).map((p) => ({ ...p, p: [0, 0.2, 0] as V3 })),
    ...[0, 1].map((i) => ({ g: rbox(1.5, 0.02, 0.02, 0.008, 1), c: "#8E8AD6", p: [0, -0.14 - i * 0.26, 0.075] as V3 })),
    { g: rbox(0.02, 0.5, 0.02, 0.008, 1), c: "#8E8AD6", p: [0.1, -0.54, 0.075] },
    { g: rbox(0.56, 0.08, 0.02, 0.03, 1), c: C.lime, p: [-0.42, -0.02, 0.075] },
    { g: rbox(0.4, 0.07, 0.02, 0.03, 1), c: C.white, p: [-0.5, -0.27, 0.075] },
    { g: rbox(0.34, 0.07, 0.02, 0.03, 1), c: C.white, p: [0.4, -0.27, 0.075] },
    { g: cyl(0.09, 0.03, 24, 0.01), c: C.coral, p: [0.44, -0.62, 0.075], r: [Math.PI / 2, 0, 0] },
  ]),
);
const stick = lazy(() => {
  const g = build([{ g: rbox(1.7, 0.2, 0.15, 0.05), c: "#2C2880" }, ...stripes(1.7)]);
  g.translate(0.85, 0.1, 0);
  return g;
});
const hinge = lazy(() => build([{ g: cyl(0.1, 0.2, 24, 0.02), c: C.lime, r: [Math.PI / 2, 0, 0] }]));
export function Clapper({ live }: ToyProps) {
  const arm = useRef<THREE.Mesh>(null);
  const g = useRef<THREE.Group>(null);
  useAct(live, ({ t, act, run }) => {
    const u = run % 2.2;
    const clap = seg(u, 0.45, 0.56) * (1 - seg(u, 1.1, 1.7));
    arm.current!.rotation.z = lerp(0.36 + Math.sin(t * 1.2) * 0.04, 0.62 - clap * 0.62, act);
    const hit = act * Math.max(0, 1 - Math.abs(u - 0.6) * 9);
    g.current!.position.y = Math.sin(t * 1.1) * 0.03 - hit * 0.05;
    g.current!.rotation.z = -0.05 - hit * 0.03;
  });
  return (
    <group rotation={[0.04, -0.42, 0]} position={[0, -0.06, 0]}>
      <group ref={g}>
        <mesh geometry={slate()} material={mat.clean} castShadow receiveShadow />
        <mesh ref={arm} geometry={stick()} material={mat.toy} position={[-0.85, 0.32, 0]} castShadow />
        <mesh geometry={hinge()} material={mat.clean} position={[-0.82, 0.34, 0]} />
      </group>
    </group>
  );
}
