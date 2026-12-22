import { useRef } from "react";
import * as THREE from "three";
import { lerp, mod } from "@/lib/base";
import { lazy, pop, seg, useAct, type ToyProps } from "../act";
import { ball, build, C, cone, cyl, lathe, pill, rbox, ring, solid, type Part } from "../kit";
import { mat, sign } from "../materials";

/* ---------- Rice: screenshots fly into a floating panel ---------- */
const riceDesk = lazy(() => {
  const keys: Part[] = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) keys.push({ g: rbox(0.14, 0.05, 0.13, 0.03, 1), c: r === 2 && i > 1 && i < 7 ? C.white : i % 4 === 0 ? C.lav : C.white, p: [-0.68 + i * 0.17, -0.81, -0.02 + r * 0.17] });
  return build([
    { g: rbox(2, 0.12, 1.35, 0.06), c: C.cream, p: [0, -0.9, 0.08] },
    { g: rbox(0.62, 0.03, 0.36, 0.015, 1), c: C.white, p: [0, -0.835, 0.55] },
    { g: rbox(1.96, 1.34, 0.1, 0.09), c: C.cream, p: [0, -0.19, -0.62], r: [-0.13, 0, 0] },
    ...keys,
  ]);
});
const riceScreen = lazy(() =>
  build([
    { g: rbox(1.8, 1.17, 0.05, 0.05), c: "#5B3DF0", p: [0, -0.185, -0.575], r: [-0.13, 0, 0] },
    { g: rbox(0.7, 0.07, 0.02, 0.02, 1), c: "#A897FF", p: [-0.45, 0.24, -0.598], r: [-0.13, 0, 0] },
    { g: rbox(0.5, 0.07, 0.02, 0.02, 1), c: "#7E67FF", p: [-0.55, 0.1, -0.58], r: [-0.13, 0, 0] },
    { g: rbox(0.6, 0.5, 0.02, 0.04, 1), c: "#7E67FF", p: [-0.5, -0.32, -0.525], r: [-0.13, 0, 0] },
  ]),
);
const ricePanel = lazy(() => rbox(1.12, 1.5, 0.12, 0.13, 4));
const riceUi = lazy(() =>
  build([
    { g: ball(0.09, 16, 12), c: "#FFF6E4", p: [-0.4, 0.6, 0.08], r: [0, 0, -0.5], s: [0.72, 1.35, 0.6] },
    { g: rbox(0.36, 0.06, 0.03, 0.03, 1), c: "#B9A58B", p: [-0.1, 0.6, 0.07] },
    { g: rbox(0.94, 0.17, 0.05, 0.08), c: "#FFF0DC", p: [0, -0.59, 0.07] },
    { g: cyl(0.065, 0.05), c: C.orange, p: [0.37, -0.59, 0.09], r: [Math.PI / 2, 0, 0] },
  ]),
);
const riceAsk = lazy(() => build([{ g: rbox(0.56, 0.18, 0.06, 0.08), c: C.orange, p: [0, 0, 0] }, { g: rbox(0.36, 0.035, 0.02, 0.015, 1), c: "#FFE3C2", p: [0, 0, 0.035] }]));
const riceAnswer = lazy(() =>
  build([
    { g: rbox(0.82, 0.4, 0.06, 0.09), c: C.white },
    { g: rbox(0.6, 0.035, 0.02, 0.015, 1), c: "#8D86C9", p: [-0.03, 0.09, 0.035] },
    { g: rbox(0.64, 0.035, 0.02, 0.015, 1), c: "#B8B2E4", p: [-0.01, 0, 0.035] },
    { g: rbox(0.4, 0.035, 0.02, 0.015, 1), c: "#B8B2E4", p: [-0.13, -0.09, 0.035] },
  ]),
);
const riceShot = lazy(() =>
  [C.sky, C.pink, C.lime].map((c, i) =>
    build([
      { g: rbox(0.74, 0.54, 0.05, 0.06), c: C.white },
      { g: rbox(0.64, 0.44, 0.03, 0.04), c, p: [0, 0, 0.02] },
      { g: rbox([0.34, 0.2, 0.44][i], 0.05, 0.02, 0.02, 1), c: C.white, p: [[-0.1, -0.16, 0][i], 0.11, 0.04] },
      { g: rbox(0.2, 0.18, 0.02, 0.03, 1), c: C.white, p: [[0.16, 0.14, -0.14][i], -0.07, 0.04] },
    ]),
  ),
);
const SHOT_REST = [[-1.12, 0.72, 0.25], [-1.02, -0.18, 0.72], [-0.28, 1.12, 0.1]];

export function Rice({ live }: ToyProps) {
  const panel = useRef<THREE.Group>(null);
  const shots = useRef<(THREE.Mesh | null)[]>([]);
  const ask = useRef<THREE.Mesh>(null);
  const answer = useRef<THREE.Mesh>(null);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4.6;
    const back = seg(u, 3.9, 4.5);
    panel.current!.position.set(0.36, 0.2 + Math.sin(t * 1.3) * 0.04, 0.42 + act * 0.1);
    panel.current!.rotation.set(0.02, -0.2 + act * 0.1, Math.sin(t * 0.9) * 0.015);
    shots.current.forEach((m, i) => {
      const k = Math.max(seg(u, 0.1 + i * 0.35, 0.75 + i * 0.35) - back, 0) * act;
      const [x, y, z] = SHOT_REST[i];
      const arc = Math.sin(k * Math.PI) * 0.35;
      m!.position.set(lerp(x, 0.06 + i * 0.3, k), lerp(y + Math.sin(t * 1.1 + i * 2) * 0.05, 0.55, k) + arc, lerp(z, 0.66, k) + arc);
      m!.rotation.set(0, lerp(0.42 - i * 0.12, -0.12, k), lerp([0.12, -0.1, 0.06][i], 0, k));
      m!.scale.setScalar(lerp(1, 0.36, k));
    });
    ask.current!.scale.setScalar(lerp(1, pop(u, 1.35, 1.75) * (1 - back) || 0.001, act));
    answer.current!.scale.setScalar(lerp(1, pop(u, 1.9, 2.4) * (1 - back) || 0.001, act));
  });
  return (
    <group rotation={[0.08, 0.12, 0]}>
      <mesh geometry={riceDesk()} material={mat.toy} castShadow receiveShadow />
      <mesh geometry={riceScreen()} material={mat.clean} />
      <group ref={panel}>
        <mesh geometry={ricePanel()} material={mat.frost} castShadow />
        <mesh geometry={riceUi()} material={mat.clean} />
        <mesh ref={ask} geometry={riceAsk()} material={mat.clean} position={[0.2, 0.1, 0.09]} />
        <mesh ref={answer} geometry={riceAnswer()} material={mat.clean} position={[-0.06, -0.25, 0.09]} />
      </group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { shots.current[i] = m; }} geometry={riceShot()[i]} material={mat.clean} castShadow />
      ))}
    </group>
  );
}

/* ---------- Flake FAR: one asset, three books, three speeds ---------- */
const BOOKS = [
  { x: -0.84, c: ["#1E9E62", "#3ED598"], f: (y: number) => 1 - y / 5 },
  { x: 0, c: ["#FFB300", "#FFDB4D"], f: (y: number) => 0.55 ** y },
  { x: 0.84, c: ["#2F6BFF", "#7FB2FF"], f: (y: number) => 1 - y / 9 },
];
const SLABS = 7;
const SH = 0.165;
const ledgerBase = lazy(() =>
  build([
    { g: rbox(2.75, 0.16, 1.2, 0.08), c: C.white, p: [0, -0.92, 0] },
    ...BOOKS.map((b) => ({ g: rbox(0.76, 0.07, 0.8, 0.035), c: b.c[1], p: [b.x, -0.82, 0] as [number, number, number] })),
  ]),
);
const slab = lazy(() => BOOKS.map((b) => b.c.map((c) => build([{ g: rbox(0.62, SH * 0.94, 0.62, 0.05), c }]))));
const laptop = lazy(() =>
  build([
    { g: rbox(0.5, 0.045, 0.36, 0.02, 2), c: C.white },
    { g: rbox(0.5, 0.34, 0.035, 0.03, 2), c: C.white, p: [0, 0.17, -0.19], r: [-0.22, 0, 0] },
    { g: rbox(0.43, 0.27, 0.02, 0.02, 1), c: C.ink, p: [0, 0.172, -0.17], r: [-0.22, 0, 0] },
    { g: rbox(0.36, 0.01, 0.13, 0.004, 1), c: C.slate, p: [0, 0.025, -0.04] },
  ]),
);
export function Ledger({ live }: ToyProps) {
  const cells = useRef<(THREE.Mesh | null)[][]>([[], [], []]);
  const tops = useRef<(THREE.Mesh | null)[]>([]);
  useAct(live, ({ t, act, run }) => {
    const u = run % 5.4;
    const year = Math.min(5, Math.max(0, u - 0.3) * 1.55) * (1 - seg(u, 4.6, 5.3));
    BOOKS.forEach((b, i) => {
      const v = lerp([1, 0.72, 0.9][i], Math.max(0, b.f(year)), act) * SLABS;
      cells.current[i].forEach((m, j) => {
        const k = Math.min(1, Math.max(0.0001, v - j));
        m!.visible = k > 0.02;
        m!.scale.set(1, k, 1);
        m!.position.y = -0.785 + j * SH + (k * SH) / 2;
      });
      const m = tops.current[i]!;
      m.position.set(b.x, -0.755 + v * SH, 0);
      m.rotation.y = Math.sin(t * 0.7 + i) * 0.12;
    });
  });
  return (
    <group rotation={[0.14, -0.3, 0]} position={[0, 0.06, 0]}>
      <mesh geometry={ledgerBase()} material={mat.toy} receiveShadow castShadow />
      {BOOKS.map((b, i) => (
        <group key={i}>
          {Array.from({ length: SLABS }, (_, j) => (
            <mesh key={j} ref={(m) => { cells.current[i][j] = m; }} geometry={slab()[i][j % 2]} material={mat.clean} position-x={b.x} castShadow receiveShadow />
          ))}
          <mesh ref={(m) => { tops.current[i] = m; }} geometry={laptop()} material={mat.toy} castShadow />
        </group>
      ))}
    </group>
  );
}

/* ---------- Smart Vision Trainer: a camera that names an avocado ---------- */
const camBody = lazy(() =>
  build([
    { g: rbox(1.16, 0.78, 0.5, 0.13, 4), c: "#6C48FF" },
    { g: rbox(1.17, 0.2, 0.51, 0.06), c: C.white, p: [0, 0.16, 0] },
    { g: rbox(0.46, 0.2, 0.4, 0.08), c: "#6C48FF", p: [0.05, 0.44, 0] },
    { g: cyl(0.09, 0.1), c: C.coral, p: [-0.38, 0.42, 0] },
    { g: rbox(0.22, 0.13, 0.04, 0.03, 2), c: "#FFF7D6", p: [0.38, 0.2, 0.25] },
    { g: cyl(0.4, 0.2, 40, 0.04), c: C.white, p: [0, -0.04, 0.3], r: [Math.PI / 2, 0, 0] },
    ...[0, 1, 2].map((i) => ({ g: cyl(0.035, 1.15, 12), c: C.wood, p: [Math.cos(i * 2.1 + 0.5) * 0.25, -0.88, Math.sin(i * 2.1 + 0.5) * 0.25] as [number, number, number], r: [Math.sin(i * 2.1 + 0.5) * -0.36, 0, Math.cos(i * 2.1 + 0.5) * 0.36] as [number, number, number] })),
  ]),
);
const camLens = lazy(() =>
  build([
    { g: cyl(0.33, 0.34, 40, 0.03), c: C.ink, r: [Math.PI / 2, 0, 0] },
    { g: ring(0.29, 0.035, Math.PI * 2, 10, 40), c: C.lime, p: [0, 0, 0.17] },
    { g: ball(0.27, 28, 18), c: "#1A0F66", p: [0, 0, 0.09], s: [1, 1, 0.55] },
    { g: ball(0.07, 12, 10), c: C.white, p: [-0.1, 0.1, 0.22], s: [1, 1, 0.4] },
  ]),
);
const avocado = lazy(() => {
  const prof: [number, number][] = [[0.0001, -0.56], [0.24, -0.52], [0.41, -0.36], [0.44, -0.16], [0.36, 0.08], [0.25, 0.28], [0.17, 0.42], [0.08, 0.5], [0.0001, 0.52]];
  const curve = new THREE.CatmullRomCurve3(prof.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(30);
  const half = (k: number) => {
    const s = new THREE.Shape();
    curve.forEach((p, i) => (i ? s.lineTo(p.x * k, p.y * k) : s.moveTo(p.x * k, p.y * k)));
    [...curve].reverse().forEach((p) => s.lineTo(-p.x * k, p.y * k));
    return s;
  };
  return build([
    { g: lathe(curve.map((p) => [Math.max(0.0001, p.x), p.y]), 36), c: "#2E6B25", p: [0, 0, -0.03], s: [1, 1, 0.82] },
    { g: solid(half(0.985), 0.03, 0.012), c: "#A9D94A", p: [0, 0, 0.36] },
    { g: solid(half(0.86), 0.03, 0.012), c: "#F0F7A6", p: [0, 0, 0.375] },
    { g: ball(0.2, 26, 18), c: "#8A4520", p: [0, -0.17, 0.4], s: [1, 1.06, 0.8] },
  ]);
});
const bracket = lazy(() => build([{ g: rbox(0.26, 0.055, 0.055, 0.025, 2), c: C.lime, p: [0.105, 0, 0] }, { g: rbox(0.055, 0.26, 0.055, 0.025, 2), c: C.lime, p: [0, -0.105, 0] }]));
const flashGeo = lazy(() => new THREE.CircleGeometry(1, 32));
const avoLabel = lazy(() => new THREE.MeshBasicMaterial({ map: sign("avocado", { w: 200, h: 64, bg: "#BDF52E", fg: "#1C1954", size: 36, round: 32 }), transparent: true, toneMapped: false }));
const flashMat = lazy(() => new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0, depthWrite: false }));
export function Camera({ live }: ToyProps) {
  const cam = useRef<THREE.Group>(null);
  const lens = useRef<THREE.Mesh>(null);
  const avo = useRef<THREE.Group>(null);
  const box = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Mesh>(null);
  const flash = useRef<THREE.Mesh>(null);
  useAct(live, ({ t, act, run }) => {
    const u = run % 3.4;
    const lock = pop(u, 0.25, 0.7) * (1 - seg(u, 3, 3.35));
    const k = lerp(0.72 + Math.sin(t * 1.4) * 0.1, lock, act);
    cam.current!.rotation.z = Math.sin(t * 0.8) * 0.02;
    lens.current!.position.z = 0.5 + act * 0.1 * Math.sin(Math.min(u, 0.6) * 10);
    avo.current!.position.y = -0.32 + Math.sin(t * 1.5) * 0.035 + act * Math.abs(Math.sin(u * 4)) * 0.05;
    avo.current!.rotation.y = -0.22 + Math.sin(t * 0.7) * 0.16;
    const s = lerp(1.5, 1, k);
    box.current!.children.forEach((c, i) => c.position.set((i % 2 ? 1 : -1) * 0.6 * s, (i < 2 ? 1 : -1) * 0.74 * s, 0));
    const tg = act * pop(u, 0.7, 1.05) * (1 - seg(u, 3, 3.3));
    tag.current!.scale.setScalar(Math.max(0.001, lerp(0, 1, tg)));
    const f = act * Math.max(0, 1 - Math.abs(u - 0.72) * 9);
    flash.current!.scale.setScalar(0.3 + f * 1.1);
    (flash.current!.material as THREE.MeshBasicMaterial).opacity = f * 0.85;
  });
  return (
    <group rotation={[0.06, -0.12, 0]} position={[-0.08, 0.12, 0]} scale={0.94}>
      <group ref={cam} position={[-0.68, 0.26, -0.1]} rotation={[0, 0.62, 0]}>
        <mesh geometry={camBody()} material={mat.toy} castShadow receiveShadow />
        <mesh ref={lens} geometry={camLens()} material={mat.clean} position={[0, -0.04, 0.5]} castShadow />
        <mesh ref={flash} geometry={flashGeo()} material={flashMat()} position={[0.38, 0.2, 0.4]} />
      </group>
      <group ref={avo} position={[0.76, -0.32, 0.4]}>
        <mesh geometry={avocado()} material={mat.clean} castShadow />
      </group>
      <group ref={box} position={[0.71, -0.27, 0.92]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} geometry={bracket()} material={mat.glow} rotation={[0, i % 2 ? Math.PI : 0, 0]} scale={[1, i < 2 ? 1 : -1, 1]} />
        ))}
      </group>
      <mesh ref={tag} position={[0.71, 0.66, 0.94]} material={avoLabel()}>
        <planeGeometry args={[0.8, 0.256]} />
      </mesh>
    </group>
  );
}

/* ---------- Bus Adda: a bus on a moving road ---------- */
export const busBody = lazy(() => {
  const win: Part[] = [];
  for (const z of [-0.445, 0.445]) {
    for (let i = 0; i < 4; i++) win.push({ g: rbox(0.36, 0.34, 0.03, 0.05, 2), c: "#17306B", p: [-0.72 + i * 0.42, 0.2, z] });
    win.push({ g: rbox(1.98, 0.07, 0.02, 0.01, 1), c: C.yellow, p: [0, -0.06, z] });
  }
  return build([
    { g: rbox(2.14, 0.96, 0.88, 0.17, 4), c: C.coral, p: [0, 0.02, 0] },
    { g: rbox(2.16, 0.2, 0.9, 0.08), c: C.white, p: [0, -0.36, 0] },
    { g: rbox(1.86, 0.12, 0.7, 0.06), c: C.white, p: [-0.02, 0.51, 0] },
    { g: rbox(0.5, 0.1, 0.44, 0.04, 2), c: C.grey, p: [-0.4, 0.6, 0] },
    { g: rbox(0.05, 0.46, 0.7, 0.024, 2), c: "#17306B", p: [1.065, 0.17, 0] },
    { g: rbox(0.05, 0.13, 0.52, 0.02, 2), c: C.yellow, p: [1.07, 0.44, 0] },
    { g: cyl(0.075, 0.05, 20), c: "#FFF3B0", p: [1.08, -0.2, 0.28], r: [0, 0, Math.PI / 2] },
    { g: cyl(0.075, 0.05, 20), c: "#FFF3B0", p: [1.08, -0.2, -0.28], r: [0, 0, Math.PI / 2] },
    { g: rbox(0.32, 0.6, 0.03, 0.04, 2), c: "#8FD0FF", p: [0.86, 0.04, 0.45] },
    ...win,
  ]);
});
export const wheel = lazy(() =>
  build([
    { g: cyl(0.2, 0.15, 28, 0.04), c: C.ink, r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.1, 0.17, 20, 0.02), c: C.white, r: [Math.PI / 2, 0, 0] },
    { g: rbox(0.035, 0.15, 0.18, 0.01, 1), c: C.coral },
  ]),
);
const road = lazy(() =>
  build([
    { g: rbox(3.1, 0.14, 1.95, 0.07), c: "#4A4785", p: [0, -0.93, 0] },
    { g: rbox(3.1, 0.18, 0.42, 0.06), c: "#F3EEFF", p: [0, -0.91, -0.8] },
  ]),
);
const dash = lazy(() => build([{ g: rbox(0.34, 0.02, 0.07, 0.01, 1), c: C.white }]));
const busStop = lazy(() =>
  build([
    { g: cyl(0.03, 1.05, 12), c: C.white, p: [0, 0.5, 0] },
    { g: cyl(0.2, 0.05, 32, 0.02), c: C.yellow, p: [0, 1.06, 0], r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.13, 0.06, 32, 0.02), c: C.blue, p: [0, 1.06, 0], r: [Math.PI / 2, 0, 0] },
    { g: rbox(0.34, 0.06, 0.16, 0.03, 2), c: C.wood, p: [0.35, 0.22, 0] },
    { g: rbox(0.05, 0.2, 0.12, 0.02, 1), c: C.slate, p: [0.24, 0.1, 0] },
    { g: rbox(0.05, 0.2, 0.12, 0.02, 1), c: C.slate, p: [0.46, 0.1, 0] },
  ]),
);
export const pine = lazy(() =>
  build([
    { g: cyl(0.05, 0.22, 10), c: C.brown, p: [0, 0.1, 0] },
    { g: cone(0.3, 0.42, 9), c: "#138A5B", p: [0, 0.38, 0] },
    { g: cone(0.24, 0.38, 9), c: "#19A56C", p: [0, 0.6, 0] },
    { g: cone(0.16, 0.32, 9), c: "#24BF80", p: [0, 0.81, 0] },
  ]),
);
const SPAN = 3.0;
export function Bus({ live }: ToyProps) {
  const bus = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Mesh | null)[]>([]);
  const dashes = useRef<(THREE.Mesh | null)[]>([]);
  const side = useRef<(THREE.Object3D | null)[]>([]);
  const st = useRef({ d: 0, v: 0 });
  useAct(live, ({ t, dt, act, run }) => {
    const u = run % 4.4;
    const go = act * (u < 2.5 ? 1 : u < 3.6 ? 1 - seg(u, 2.5, 3.0) : seg(u, 3.6, 4.2));
    const goal = 0.22 + go * 2.1 - act * 0.22;
    const pv = st.current.v;
    st.current.v += (goal - pv) * (1 - Math.exp(-5 * dt));
    const acc = (st.current.v - pv) / Math.max(dt, 0.001);
    st.current.d += st.current.v * dt;
    const { d, v } = st.current;
    bus.current!.position.y = -0.2 + Math.abs(Math.sin(d * 5)) * 0.018 * Math.min(1, v);
    bus.current!.rotation.z += (acc * 0.016 - bus.current!.rotation.z) * 0.2;
    bus.current!.rotation.x = Math.sin(t * 2) * 0.004;
    wheels.current.forEach((w) => (w!.rotation.z = -d / 0.2));
    const place = (o: THREE.Object3D, x0: number) => {
      const x = mod(x0 - d + SPAN / 2, SPAN) - SPAN / 2;
      o.position.x = x;
      o.scale.setScalar(Math.max(0.001, seg(SPAN / 2 - Math.abs(x), 0.02, 0.26)));
    };
    dashes.current.forEach((o, i) => place(o!, (i * SPAN) / 5));
    side.current.forEach((o, i) => o && place(o, [0.2, 1.1, 2.1][i]));
  });
  return (
    <group rotation={[0.16, -0.5, 0]} position={[0, 0.08, 0]} scale={0.94}>
      <mesh geometry={road()} material={mat.toy} receiveShadow castShadow />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} ref={(m) => { dashes.current[i] = m; }} geometry={dash()} material={mat.clean} position={[0, -0.85, 0.72]} />
      ))}
      <mesh ref={(m) => { side.current[0] = m; }} geometry={busStop()} material={mat.toy} position={[0, -0.82, -0.8]} castShadow />
      <mesh ref={(m) => { side.current[1] = m; }} geometry={pine()} material={mat.toy} position={[0, -0.82, -0.82]} castShadow />
      <mesh ref={(m) => { side.current[2] = m; }} geometry={pine()} material={mat.toy} position={[0, -0.82, -0.78]} castShadow />
      <group ref={bus} position={[0, -0.2, 0.05]}>
        <mesh geometry={busBody()} material={mat.toy} castShadow receiveShadow />
        {[[-0.66, 0.4], [0.62, 0.4], [-0.66, -0.4], [0.62, -0.4]].map(([x, z], i) => (
          <mesh key={i} ref={(m) => { wheels.current[i] = m; }} geometry={wheel()} material={mat.clean} position={[x, -0.45, z]} castShadow />
        ))}
      </group>
    </group>
  );
}

/* ---------- Person Recognizer: three faces, one it knows ---------- */
const PEGS = [
  { x: -0.88, body: C.sky, skin: "#F4C79C", hair: "#4A2412" },
  { x: 0, body: C.yellow, skin: "#8E5A38", hair: "#1C1218" },
  { x: 0.88, body: "#FF4F9A", skin: "#CE9162", hair: "#2B1510" },
];
const peg = lazy(() =>
  PEGS.map((p, i) =>
    build([
      { g: lathe([[0.0001, -0.52], [0.3, -0.52], [0.35, -0.47], [0.33, -0.1], [0.24, 0.18], [0.14, 0.27], [0.0001, 0.28]], 32), c: p.body },
      { g: ball(0.32, 32, 22), c: p.skin, p: [0, 0.5, 0] },
      { g: ball(0.335, 32, 22), c: p.hair, p: [0, 0.56, -0.05], s: [1.02, 0.94, 0.98] },
      ...(i === 1 ? [{ g: ball(0.15, 20, 14), c: p.hair, p: [0, 0.93, -0.06] as [number, number, number] }] : []),
      ...(i === 2 ? [-1, 1].map((s) => ({ g: ball(0.13, 18, 12), c: p.hair, p: [s * 0.33, 0.42, -0.08] as [number, number, number], s: [0.8, 1.5, 0.9] as [number, number, number] })) : []),
      { g: ball(0.3, 32, 22), c: p.skin, p: [0, 0.47, 0.06], s: [0.94, 0.86, 0.95] },
      ...[-1, 1].flatMap((s) => [
        { g: ball(0.036, 12, 10), c: C.ink, p: [s * 0.11, 0.5, 0.325] as [number, number, number], s: [1, 1.3, 0.5] as [number, number, number] },
        { g: ball(0.05, 12, 8), c: "#FF8C8C", p: [s * 0.18, 0.41, 0.3] as [number, number, number], s: [1, 0.6, 0.3] as [number, number, number] },
      ]),
      { g: ring(0.075, 0.014, Math.PI, 8, 16), c: C.ink, p: [0, 0.42, 0.335], r: [0, 0, Math.PI] },
    ]),
  ),
);
const pegBase = lazy(() => build([{ g: rbox(2.8, 0.16, 1.05, 0.08), c: C.white, p: [0, -0.92, 0] }]));
const faceFrame = lazy(() =>
  build(
    [0, 1, 2, 3].flatMap((i) => {
      const a = i % 2 ? 1 : -1;
      const b = i < 2 ? 1 : -1;
      return [
        { g: rbox(0.22, 0.05, 0.05, 0.022, 2), c: C.white, p: [a * 0.32, b * 0.42, 0] as [number, number, number] },
        { g: rbox(0.05, 0.22, 0.05, 0.022, 2), c: C.white, p: [a * 0.41, b * 0.33, 0] as [number, number, number] },
      ];
    }),
  ),
);
const verdict = lazy(() => ["?", "?", "✓"].map((s, i) => new THREE.MeshBasicMaterial({ map: sign(s, { w: 96, h: 96, bg: i === 2 ? "#12B76A" : "#FFFFFF", fg: i === 2 ? "#FFFFFF" : "#1C1954", size: 62, round: 48 }), transparent: true, toneMapped: false })));
export function People({ live }: ToyProps) {
  const pegs = useRef<(THREE.Mesh | null)[]>([]);
  const fr = useRef<THREE.Mesh>(null);
  const marks = useRef<(THREE.Mesh | null)[]>([]);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4.2;
    const at = lerp(1 + Math.sin(t * 0.6) * 0.9, seg(u, 0.7, 0.95) + seg(u, 1.6, 1.85), act);
    fr.current!.position.x = -0.88 + at * 0.88;
    fr.current!.scale.setScalar(1 + act * 0.06 * Math.sin(t * 9));
    pegs.current.forEach((p, i) => {
      const yes = i === 2 ? act * Math.abs(Math.sin((u - 2.1) * 6)) * (u > 2.1 && u < 3.7 ? 1 : 0) : 0;
      p!.position.y = -0.32 + yes * 0.22;
      p!.rotation.z = Math.sin(t * 1.2 + i * 2) * 0.03;
      p!.rotation.y = Math.sin(t * 0.8 + i) * 0.18;
      const m = marks.current[i]!;
      m.scale.setScalar(Math.max(0.001, act * pop(u, 0.35 + i * 0.9, 0.7 + i * 0.9) * (1 - seg(u, 3.8, 4.1))));
      m.position.y = 0.92 + yes * 0.2 + (i === 1 ? 0.12 : 0);
    });
  });
  return (
    <group rotation={[0.1, -0.16, 0]} position={[0, -0.02, 0]}>
      <mesh geometry={pegBase()} material={mat.toy} castShadow receiveShadow />
      {PEGS.map((p, i) => (
        <group key={i} position-x={p.x}>
          <mesh ref={(m) => { pegs.current[i] = m; }} geometry={peg()[i]} material={mat.clean} castShadow receiveShadow />
          <mesh ref={(m) => { marks.current[i] = m; }} position={[0.3, 0.92, 0.3]} material={verdict()[i]}>
            <planeGeometry args={[0.32, 0.32]} />
          </mesh>
        </group>
      ))}
      <mesh ref={fr} geometry={faceFrame()} material={mat.glow} position={[0, 0.18, 0.52]} />
    </group>
  );
}

/* ---------- Image Trainer: photos in, labels out ---------- */
const machine = lazy(() =>
  build([
    { g: rbox(1.32, 1.32, 1, 0.24, 4), c: C.yellow, p: [0, -0.18, 0] },
    { g: rbox(0.94, 0.6, 0.08, 0.14, 3), c: C.ink, p: [0, 0.02, 0.48] },
    { g: lathe([[0.2, 0], [0.22, 0.02], [0.46, 0.34], [0.5, 0.36], [0.46, 0.38], [0.18, 0.06]], 36), c: C.white, p: [0, 0.46, 0] },
    { g: rbox(0.62, 0.12, 0.06, 0.05, 2), c: C.ink, p: [0, -0.5, 0.49] },
    { g: cyl(0.035, 0.42, 12), c: C.white, p: [0.8, 0.02, 0], r: [0, 0, -0.5] },
    { g: ball(0.11, 20, 14), c: C.coral, p: [0.91, 0.22, 0] },
    { g: rbox(0.2, 0.12, 0.7, 0.05, 2), c: C.orange, p: [-0.42, -0.88, 0] },
    { g: rbox(0.2, 0.12, 0.7, 0.05, 2), c: C.orange, p: [0.42, -0.88, 0] },
  ]),
);
const lights = lazy(() => build([C.coral, C.lime, C.cyan].map((c, i) => ({ g: ball(0.05, 14, 10), c, p: [-0.16 + i * 0.16, -0.36, 0.5] as [number, number, number] }))));
const eye = lazy(() => build([{ g: pill(0.055, 0.1), c: "#BDF52E" }]));
const photo = lazy(() =>
  [
    { bg: C.sky, s: { g: cone(0.12, 0.2, 5), c: C.white } },
    { bg: C.pink, s: { g: ball(0.1, 16, 12), c: C.yellow } },
    { bg: C.violet, s: { g: rbox(0.17, 0.17, 0.05, 0.03, 2), c: C.lime } },
  ].map(({ bg, s }) => build([{ g: rbox(0.5, 0.5, 0.05, 0.05), c: C.white }, { g: rbox(0.41, 0.41, 0.03, 0.03, 2), c: bg, p: [0, 0, 0.02] }, { ...s, p: [0, 0, 0.05] as [number, number, number], s: [1, 1, 0.4] as [number, number, number] }])),
);
const tagGeo = lazy(() => [C.sky, C.pink, C.violet].map((c) => build([{ g: rbox(0.5, 0.22, 0.05, 0.06), c: C.white }, { g: ball(0.05, 12, 10), c, p: [-0.15, 0, 0.03], s: [1, 1, 0.4] }, { g: rbox(0.22, 0.05, 0.02, 0.02, 1), c, p: [0.06, 0, 0.03] }])));
export function Machine({ live }: ToyProps) {
  const body = useRef<THREE.Group>(null);
  const photos = useRef<(THREE.Mesh | null)[]>([]);
  const tags = useRef<(THREE.Mesh | null)[]>([]);
  const eyes = useRef<THREE.Group>(null);
  useAct(live, ({ t, act, run }) => {
    const L = 4.5;
    let gulp = 0;
    photos.current.forEach((p, i) => {
      const u = (run + 0.0001) % L - i * 1.5;
      const w = u < 0 ? u + L : u;
      const k = seg(w, 0.05, 0.6);
      gulp += act * Math.max(0, 1 - Math.abs(w - 0.62) * 5);
      const rest = [[-1.02, 0.62, 0.1], [0.12, 1.2, -0.05], [1.02, 0.78, 0.05]][i];
      const kk = k * act;
      p!.position.set(lerp(rest[0], 0, kk), lerp(rest[1] + Math.sin(t * 1.2 + i * 2) * 0.05, 0.5, kk) + Math.sin(kk * Math.PI) * 0.45, lerp(rest[2], 0, kk));
      p!.rotation.set(0, lerp([0.35, 0, -0.35][i], 0, kk) + Math.sin(t + i) * 0.1, lerp([0.18, -0.08, -0.2][i], 0, kk));
      const back = seg(w, 3.3, 4.1);
      p!.scale.setScalar(Math.max(0.001, lerp(1, w < 3.3 ? 1 - seg(w, 0.48, 0.66) : back, act)));
      if (w > 3.3 && act > 0.5) p!.position.set(rest[0], rest[1], rest[2]);
      const o = seg(w, 0.95, 1.35);
      const g = tags.current[i]!;
      const drop = seg(w, 1.5, 2.1);
      g.position.set(lerp(0, [-0.34, 0.36, 0.02][i], drop), lerp(-0.5, -0.86, drop * drop), 0.36 + o * 0.28 + drop * 0.34);
      g.rotation.set(lerp(0, -Math.PI / 2 + 0.25, drop), 0, lerp(0, [0.3, -0.25, 0.05][i], drop));
      g.scale.setScalar(Math.max(0.001, act * o * (1 - seg(w, 3.7, 4.2))));
    });
    const s = Math.sin(t * 30) * 0.008 * act * (gulp > 0.05 ? 1 : 0.25);
    body.current!.scale.set(1 + gulp * 0.06, 1 - gulp * 0.07, 1 + gulp * 0.06);
    body.current!.position.set(s, -gulp * 0.05, 0);
    eyes.current!.scale.y = Math.sin(t * 0.9) > 0.985 || gulp > 0.4 ? 0.15 : 1;
    eyes.current!.position.x = Math.sin(t * 0.6) * 0.05;
  });
  return (
    <group rotation={[0.1, -0.34, 0]} position={[0, -0.04, 0]}>
      <group ref={body}>
        <mesh geometry={machine()} material={mat.toy} castShadow receiveShadow />
        <mesh geometry={lights()} material={mat.glow} />
        <group ref={eyes} position={[0, 0.04, 0.53]}>
          <mesh geometry={eye()} material={mat.glow} position-x={-0.17} />
          <mesh geometry={eye()} material={mat.glow} position-x={0.17} />
        </group>
      </group>
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <mesh ref={(m) => { photos.current[i] = m; }} geometry={photo()[i]} material={mat.clean} castShadow />
          <mesh ref={(m) => { tags.current[i] = m; }} geometry={tagGeo()[i]} material={mat.clean} castShadow />
        </group>
      ))}
    </group>
  );
}
