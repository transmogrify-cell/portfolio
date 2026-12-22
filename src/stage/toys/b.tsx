import { useGLTF } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { asset, lerp } from "@/lib/base";
import { lazy, pop, seg, useAct, type ToyProps } from "../act";
import { ball, build, C, cone, cyl, lathe, rbox, ring, solid, type Part } from "../kit";
import { mat, sign } from "../materials";

type V3 = [number, number, number];

/* ---------- Fact Club: a stamp and the morning paper ---------- */
const paper = lazy(() => {
  const l: Part[] = [];
  const bar = (x: number, z: number, w: number, d: number, c: string) => l.push({ g: rbox(w, 0.012, d, 0.005, 1), c, p: [x, -0.835, z] });
  bar(0, -0.62, 1.5, 0.13, C.ink);
  bar(-0.4, -0.4, 0.7, 0.045, "#8C92B8");
  bar(-0.38, -0.02, 0.74, 0.56, "#9ED2FF");
  for (let i = 0; i < 7; i++) bar(0.42, -0.38 + i * 0.13, i === 6 ? 0.42 : 0.68, 0.045, "#B9BFDA");
  for (let i = 0; i < 2; i++) bar(-0.38, 0.4 + i * 0.13, 0.74, 0.045, "#B9BFDA");
  return build([{ g: rbox(1.86, 0.07, 1.6, 0.03), c: C.white, p: [0, -0.88, 0] }, { g: rbox(1.8, 0.07, 1.56, 0.03), c: "#DDE5F7", p: [0.05, -0.945, 0.04], r: [0, 0.05, 0] }, ...l]);
});
const stampGeo = lazy(() =>
  build([
    { g: lathe([[0.0001, 0.98], [0.16, 0.95], [0.235, 0.83], [0.2, 0.68], [0.1, 0.55], [0.085, 0.38], [0.14, 0.24], [0.2, 0.2], [0.0001, 0.2]], 36), c: "#1F8BFF" },
    { g: rbox(1.02, 0.2, 0.56, 0.07), c: "#1F8BFF", p: [0, 0.12, 0] },
    { g: rbox(1.04, 0.06, 0.58, 0.025, 2), c: C.white, p: [0, 0.03, 0] },
    { g: rbox(0.94, 0.07, 0.48, 0.02, 2), c: "#C9184A", p: [0, -0.03, 0] },
  ]),
);
const verdicts = lazy(() => ["TRUE", "FALSE"].map((s, i) => new THREE.MeshBasicMaterial({ map: sign(s, { w: 220, h: 100, fg: i ? "#E0123F" : "#0E9F57", border: i ? "#E0123F" : "#0E9F57", size: 58, round: 16, weight: 800 }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
export function Stamp({ live }: ToyProps) {
  const s = useRef<THREE.Group>(null);
  const mark = useRef<THREE.Mesh>(null);
  const pg = useRef<THREE.Mesh>(null);
  useAct(live, ({ t, act, run }) => {
    const L = 2.6;
    const n = Math.floor(run / L);
    const u = run % L;
    const down = seg(u, 0.35, 0.52) - seg(u, 0.72, 1.15);
    const lift = seg(u, 0, 0.33) * (1 - seg(u, 0.35, 0.5));
    s.current!.position.set(lerp(0.34, 0.12, act), lerp(-0.08 + Math.sin(t * 1.3) * 0.05, 0.12 + lift * 0.25 - down * 0.89, act), lerp(0.1, 0.16, act));
    s.current!.rotation.set(0, 0.28, lerp(-0.26, -0.12 * (1 - down), act));
    const m = mark.current!;
    m.material = verdicts()[n % 2];
    const vis = act * (u > 0.5 ? 1 - seg(u, 2.3, 2.58) : 0);
    m.scale.setScalar(Math.max(0.001, vis > 0.02 ? 1 : 0));
    m.material.opacity = vis;
    pg.current!.scale.y = 1 - 0.14 * act * down;
  });
  return (
    <group rotation={[0.42, -0.36, 0]} position={[0, 0.22, 0]}>
      <mesh ref={pg} geometry={paper()} material={mat.clean} receiveShadow castShadow />
      <mesh ref={mark} position={[0.12, -0.815, 0.16]} rotation={[-Math.PI / 2, 0, 0.28]}>
        <planeGeometry args={[1.02, 0.46]} />
      </mesh>
      <group ref={s}>
        <mesh geometry={stampGeo()} material={mat.toy} castShadow />
      </group>
    </group>
  );
}

/* ---------- PackScan: a packet under a scanner ---------- */
const packet = lazy(() => {
  const bars: Part[] = [];
  [0.03, 0.05, 0.02, 0.045, 0.025, 0.05, 0.02, 0.035, 0.05].reduce((x, w) => {
    bars.push({ g: rbox(w * 0.7, 0.2, 0.012, 0.004, 1), c: C.ink, p: [x, -0.52, 0.335] });
    return x + w + 0.018;
  }, -0.34);
  return build([
    { g: rbox(1.1, 1.62, 0.6, 0.08), c: "#0FBFA6", p: [0, -0.08, 0] },
    { g: rbox(1.11, 0.24, 0.61, 0.05), c: C.yellow, p: [0, 0.6, 0] },
    { g: rbox(0.86, 1.0, 0.03, 0.05), c: C.white, p: [0, -0.2, 0.3] },
    { g: cyl(0.17, 0.03, 36), c: C.coral, p: [-0.2, 0.08, 0.32], r: [Math.PI / 2, 0, 0] },
    { g: rbox(0.3, 0.06, 0.015, 0.02, 1), c: C.ink, p: [0.18, 0.13, 0.32] },
    { g: rbox(0.24, 0.04, 0.015, 0.015, 1), c: "#A9B1D6", p: [0.15, 0.03, 0.32] },
    ...[0, 1, 2].map((i) => ({ g: rbox([0.66, 0.58, 0.62][i], 0.04, 0.015, 0.015, 1), c: "#A9B1D6", p: [[0, -0.04, -0.02][i], -0.14 - i * 0.09, 0.32] as V3 })),
    ...bars,
  ]);
});
const beam = lazy(() => new THREE.MeshBasicMaterial({ color: "#FF2E63", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
const okMat = lazy(() => new THREE.MeshBasicMaterial({ map: sign("✓", { w: 96, h: 96, bg: "#12B76A", fg: "#FFFFFF", size: 60, round: 48 }), transparent: true, toneMapped: false }));
const missMat = lazy(() => new THREE.MeshBasicMaterial({ map: sign("!", { w: 96, h: 96, bg: "#FF4F30", fg: "#FFFFFF", size: 66, round: 48 }), transparent: true, toneMapped: false }));
export function Package({ live }: ToyProps) {
  const box = useRef<THREE.Group>(null);
  const b = useRef<THREE.Mesh>(null);
  const oks = useRef<(THREE.Mesh | null)[]>([]);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4.4;
    box.current!.rotation.y = -0.42 + Math.sin(t * 0.6) * 0.12 * (1 - act) + act * 0.12;
    box.current!.position.y = Math.sin(t * 1.2) * 0.03;
    const sweep = lerp(Math.sin(t * 0.9) * 0.5, Math.cos(Math.min(u, 3) * 2.1) * 0.75, act);
    b.current!.position.y = -0.08 + sweep;
    (b.current!.material as THREE.MeshBasicMaterial).opacity = 0.28 + act * 0.4;
    oks.current.forEach((m, i) => m!.scale.setScalar(Math.max(0.001, act * pop(u, 0.7 + i * 0.55, 1.05 + i * 0.55) * (1 - seg(u, 3.9, 4.3)))));
  });
  return (
    <group rotation={[0.12, 0, 0]} position={[-0.1, 0, 0]}>
      <group ref={box}>
        <mesh geometry={packet()} material={mat.toy} castShadow receiveShadow />
        <mesh ref={b} material={beam()} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 1.0]} />
        </mesh>
      </group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { oks.current[i] = m; }} position={[0.98, 0.42 - i * 0.44, 0.35]} material={i === 2 ? missMat() : okMat()}>
          <planeGeometry args={[0.38, 0.38]} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- YouTube to Notes: frames leave the video for the notebook ---------- */
const player = lazy(() => {
  const tri = new THREE.Shape();
  tri.moveTo(-0.15, -0.2);
  tri.lineTo(0.22, 0);
  tri.lineTo(-0.15, 0.2);
  tri.closePath();
  return build([
    { g: rbox(1.66, 1.12, 0.2, 0.2, 4), c: C.red },
    { g: solid(tri, 0.05, 0.03), c: C.white, p: [0, 0.06, 0.12] },
    { g: rbox(1.3, 0.06, 0.04, 0.028, 2), c: "#FF9AA8", p: [0, -0.38, 0.11] },
    { g: rbox(0.72, 0.065, 0.045, 0.028, 2), c: C.white, p: [-0.29, -0.38, 0.115] },
  ]);
});
const pin = lazy(() => [C.yellow, C.lime, C.cyan].map((c) => build([{ g: cyl(0.014, 0.17, 8, 0.004), c: C.white, p: [0, 0.08, 0] }, { g: ball(0.065, 16, 12), c, p: [0, 0.2, 0] }])));
const book = lazy(() =>
  build([
    { g: rbox(0.98, 0.1, 1.28, 0.05), c: C.violet, p: [0, 0, 0] },
    { g: rbox(0.9, 0.09, 1.2, 0.02, 2), c: C.white, p: [0.02, 0.06, 0] },
    ...Array.from({ length: 6 }, (_, i) => ({ g: rbox(0.6, 0.012, 0.03, 0.005, 1), c: "#C3C8E6", p: [0.08, 0.11, -0.42 + i * 0.17] as V3 })),
    ...Array.from({ length: 7 }, (_, i) => ({ g: ring(0.075, 0.016, Math.PI * 2, 8, 18), c: C.grey, p: [-0.46, 0.07, -0.5 + i * 0.166] as V3 })),
  ]),
);
const still = lazy(() =>
  [["#FFB3C7", C.coral], ["#B7E4FF", C.blue], ["#FFE9A8", C.orange]].map(([a, b]) =>
    build([{ g: rbox(0.5, 0.03, 0.34, 0.014, 2), c: C.white }, { g: rbox(0.44, 0.02, 0.28, 0.008, 1), c: a, p: [0, 0.012, 0] }, { g: cone(0.08, 0.14, 4), c: b, p: [-0.06, 0.024, 0.02], r: [-Math.PI / 2, 0, 0], s: [1, 1, 0.12] }, { g: ball(0.035, 10, 8), c: b, p: [0.12, 0.024, -0.05], s: [1, 0.3, 1] }]),
  ),
);
export function Notes({ live }: ToyProps) {
  const pl = useRef<THREE.Group>(null);
  const pins = useRef<(THREE.Mesh | null)[]>([]);
  const fr = useRef<(THREE.Mesh | null)[]>([]);
  useAct(live, ({ t, act, run }) => {
    const u = run % 4.6;
    pl.current!.position.y = 0.38 + Math.sin(t * 1.2) * 0.04;
    pl.current!.rotation.set(-0.02, 0.28 + Math.sin(t * 0.7) * 0.05, 0);
    pins.current.forEach((p, i) => p!.scale.setScalar(Math.max(0.001, lerp(i < 2 ? 1 : 0.001, pop(u, 0.15 + i * 0.8, 0.5 + i * 0.8), act))));
    fr.current.forEach((f, i) => {
      const a = seg(u, 0.35 + i * 0.8, 1.15 + i * 0.8);
      const k = lerp([1, 1, 0][i], a, act);
      const end: V3 = [0.62 + (i - 1) * 0.05, -0.62 + i * 0.035, 0.55 + (i - 1) * 0.3];
      f!.position.set(lerp(-0.35, end[0], k), lerp(0.5, end[1], k) + Math.sin(k * Math.PI) * 0.5, lerp(0.1, end[2], k));
      f!.rotation.set(lerp(1.2, 0.12, k), lerp(0.2, -0.36 + (i - 1) * 0.12, k), 0);
      f!.scale.setScalar(Math.max(0.001, seg(k, 0.02, 0.2) * (1 - act * seg(u, 4.1, 4.5))));
    });
  });
  return (
    <group rotation={[0.14, -0.1, 0]} position={[0, -0.02, 0]}>
      <group ref={pl} position={[-0.36, 0.38, -0.2]}>
        <mesh geometry={player()} material={mat.toy} castShadow receiveShadow />
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(m) => { pins.current[i] = m; }} geometry={pin()[i]} material={mat.clean} position={[-0.42 + i * 0.36, -0.36, 0.14]} />
        ))}
      </group>
      <mesh geometry={book()} material={mat.clean} position={[0.62, -0.78, 0.5]} rotation={[0.12, -0.36, 0]} castShadow receiveShadow />
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { fr.current[i] = m; }} geometry={still()[i]} material={mat.clean} castShadow />
      ))}
    </group>
  );
}

/* ---------- PredictPlay: ball, bounce, stumps ---------- */
const pitch = lazy(() =>
  build([
    { g: cyl(1.45, 0.16, 56, 0.05), c: "#6CCB1F", p: [0, -0.94, 0], s: [1, 1, 0.7] },
    { g: rbox(2.4, 0.05, 0.62, 0.02, 2), c: "#F2DDA4", p: [0, -0.86, 0] },
    { g: rbox(0.03, 0.055, 0.6, 0.01, 1), c: C.white, p: [0.5, -0.858, 0] },
  ]),
);
const stump = lazy(() => build([{ g: cyl(0.052, 1.15, 16, 0.03), c: "#FFD98A", p: [0, 0.575, 0] }, { g: cyl(0.055, 0.1, 16, 0.01), c: C.blue, p: [0, 0.94, 0] }]));
const bail = lazy(() => build([{ g: cyl(0.026, 0.22, 10, 0.01), c: C.coral, r: [Math.PI / 2, 0, 0] }]));
const cricketBall = lazy(() => build([{ g: ball(0.19, 32, 22), c: "#D3122E" }, { g: ring(0.186, 0.012, Math.PI * 2, 8, 40), c: C.white, r: [0, 0.3, 0] }, { g: ring(0.183, 0.008, Math.PI * 2, 6, 40), c: "#FFD5D9", p: [0.02, 0, 0.03], r: [0, 0.3, 0] }]));
export function Cricket({ live }: ToyProps) {
  const b = useRef<THREE.Mesh>(null);
  const st = useRef<(THREE.Mesh | null)[]>([]);
  const ba = useRef<(THREE.Mesh | null)[]>([]);
  useAct(live, ({ t, act, run }) => {
    const u = run % 3.4;
    const HIT = 0.92;
    const back = seg(u, 2.7, 3.3);
    const p: V3 = [-1.05, 0.12 + Math.sin(t * 1.5) * 0.08, 0.34];
    let q: V3;
    if (u < 0.3) q = [lerp(p[0], -1.5, seg(u, 0, 0.3)), 0.45, 0.4];
    else if (u < 0.66) { const k = (u - 0.3) / 0.36; q = [lerp(-1.5, -0.1, k), 0.45 - k * k * 1.12, lerp(0.4, 0.06, k)]; }
    else if (u < HIT) { const k = (u - 0.66) / 0.26; q = [lerp(-0.1, 0.8, k), -0.67 + Math.sin(k * 2) * 0.32, 0.06]; }
    else { const k = u - HIT; q = [0.8 - Math.min(k, 1) * 0.5, Math.max(-0.67, -0.34 + k * 0.9 - k * k * 3.2), 0.06 + Math.min(k, 1) * 0.55]; }
    b.current!.position.set(lerp(p[0], lerp(q[0], p[0], back), act), lerp(p[1], lerp(q[1], p[1], back), act), lerp(p[2], lerp(q[2], p[2], back), act));
    b.current!.rotation.z = -t * 1.2 - run * 9 * act;
    const h = Math.max(0, u - HIT) * act;
    const fall = Math.min(1, h * 2.6) * (1 - back);
    st.current.forEach((s, i) => {
      s!.rotation.set((i - 1) * 0.34 * fall, 0, -[0.5, 1.15, 0.36][i] * fall);
      s!.position.set(0.86 + [0.05, 0.25, 0.04][i] * fall, -0.86 + (i === 1 ? 0.08 * fall : 0), (i - 1) * 0.2);
    });
    ba.current.forEach((s, i) => {
      const k = Math.min(h, 1.3);
      const y = 0.31 + (k * 2.6 - k * k * 3.1);
      s!.position.set(lerp(0.86 + k * 0.5, 0.86, back), lerp(Math.max(-0.83, y), 0.31, back), lerp((i ? 0.1 : -0.1) + (i ? 0.45 : -0.4) * k, i ? 0.1 : -0.1, back));
      s!.rotation.set(k * 9 * (1 - back), k * 6 * (1 - back), 0);
    });
  });
  return (
    <group rotation={[0.2, -0.5, 0]} position={[0, 0.12, 0]}>
      <mesh geometry={pitch()} material={mat.toy} receiveShadow castShadow />
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { st.current[i] = m; }} geometry={stump()} material={mat.clean} position={[0.86, -0.86, (i - 1) * 0.2]} castShadow />
      ))}
      {[0, 1].map((i) => (
        <mesh key={i} ref={(m) => { ba.current[i] = m; }} geometry={bail()} material={mat.clean} castShadow />
      ))}
      <mesh ref={b} geometry={cricketBall()} material={mat.clean} castShadow />
    </group>
  );
}

/* ---------- Chess Oracle: the knight's tour ---------- */
export const KNIGHT_URL = asset("/models/knight.glb");
export function useKnight(colour: string) {
  const { scene } = useGLTF(KNIGHT_URL);
  return useMemo(() => {
    let g: THREE.BufferGeometry | null = null;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        const p = m.geometry.getAttribute("position");
        const n = m.geometry.getAttribute("normal");
        const k = new THREE.BufferGeometry();
        const f = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
          const out = new Float32Array(a.count * 3);
          for (let i = 0; i < a.count; i++) out.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
          return new THREE.BufferAttribute(out, 3);
        };
        k.setAttribute("position", f(p));
        k.setAttribute("normal", f(n));
        k.setIndex(m.geometry.index!.clone());
        k.applyMatrix4(m.matrixWorld);
        k.computeBoundingBox();
        const b = k.boundingBox!;
        const s = 1 / (b.max.y - b.min.y);
        k.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
        k.scale(s, s, s);
        g = build([{ g: k, c: colour }]);
      }
    });
    return g!;
  }, [scene, colour]);
}
const board = lazy(() =>
  build([
    { g: rbox(2.2, 0.14, 2.2, 0.07), c: "#5B2BE0", p: [0, -0.94, 0] },
    ...Array.from({ length: 9 }, (_, i) => ({ g: rbox(0.63, 0.08, 0.63, 0.03, 2), c: i % 2 ? "#A883FF" : C.white, p: [((i % 3) - 1) * 0.66, -0.85, (Math.floor(i / 3) - 1) * 0.66] as V3 })),
  ]),
);
const TOUR = [[-1, -1], [1, 0], [-1, 1], [0, -1], [1, 1], [-1, 0], [1, -1], [0, 1]];
export function Knight({ live }: ToyProps) {
  const g = useKnight("#FFFFFF");
  const k = useRef<THREE.Mesh>(null);
  const at = useRef(1);
  useAct(live, ({ t, dt, act }) => {
    at.current += dt * act * 0.95;
    const n = Math.floor(at.current);
    const f = seg(at.current - n, 0.25, 0.85);
    const a = TOUR[n % 8];
    const b = TOUR[(n + 1) % 8];
    k.current!.position.set(lerp(a[0], b[0], f) * 0.66, -0.81 + Math.sin(f * Math.PI) * 0.62, lerp(a[1], b[1], f) * 0.66);
    k.current!.rotation.set(Math.sin(f * Math.PI) * -0.2, 1.85 + Math.sin(t * 0.8) * 0.14, 0);
    const sq = 1 - 0.1 * Math.max(0, 1 - Math.abs(at.current - n - 0.9) * 12) * act;
    k.current!.scale.set(1.36 / Math.sqrt(sq), 1.36 * sq, 1.36 / Math.sqrt(sq));
  });
  return (
    <group rotation={[0.34, -0.5, 0]} position={[0, 0.02, 0]}>
      <mesh geometry={board()} material={mat.toy} receiveShadow castShadow />
      <mesh ref={k} geometry={g} material={mat.toy} castShadow />
    </group>
  );
}

/* ---------- threads: spools that unwind ---------- */
const spool = lazy(() =>
  [C.orange, C.pink, C.blue].map((c) => {
    const wave: [number, number][] = [[0.0001, -0.42]];
    for (let i = 0; i <= 52; i++) wave.push([0.27 + (i % 2) * 0.014, -0.42 + (i / 52) * 0.84]);
    wave.push([0.0001, 0.42]);
    return build([
      { g: lathe(wave, 32), c },
      { g: cyl(0.37, 0.1, 40, 0.035), c: "#FFE3BF", p: [0, 0.47, 0] },
      { g: cyl(0.37, 0.1, 40, 0.035), c: "#FFE3BF", p: [0, -0.47, 0] },
      { g: cyl(0.09, 0.02, 24, 0.005), c: C.brown, p: [0, 0.525, 0] },
      { g: rbox(0.05, 0.02, 0.2, 0.008, 1), c: C.brown, p: [0.2, 0.525, 0] },
    ]);
  }),
);
const spoolBase = lazy(() => build([{ g: rbox(2.75, 0.14, 1.05, 0.07), c: C.white, p: [0, -0.92, 0] }, { g: rbox(2.0, 0.1, 0.24, 0.05), c: C.ink, p: [0, 0.98, -0.25] }, ...[-0.6, 0, 0.6].map((x) => ({ g: ring(0.07, 0.022, Math.PI * 2, 8, 20), c: C.lime, p: [x, 0.9, -0.25] as V3 }))]));
const strand = lazy(() =>
  [C.orange, C.pink, C.blue].map((c, i) => {
    const x = (i - 1) * 0.88;
    const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(x + 0.27, -0.2, 0.05), new THREE.Vector3(x + 0.42, 0.1, 0.18), new THREE.Vector3(x + 0.05, 0.55, 0.1), new THREE.Vector3((i - 1) * 0.6, 0.9, -0.24)]);
    return { curve: cv, geo: build([{ g: new THREE.TubeGeometry(cv, 40, 0.02, 8), c }]) };
  }),
);
const bead = lazy(() => build([{ g: ball(0.062, 14, 10), c: C.lime }]));
export function Spools({ live }: ToyProps) {
  const sp = useRef<(THREE.Mesh | null)[]>([]);
  const beads = useRef<(THREE.Mesh | null)[]>([]);
  const v = useMemo(() => new THREE.Vector3(), []);
  useAct(live, ({ t, act, run }) => {
    const u = run % 6;
    const many = u > 2.2 ? 1 : 0;
    sp.current.forEach((s, i) => {
      const on = act * (i === 1 || many ? 1 : 0);
      s!.rotation.y += 0.004 + on * 0.16;
      s!.position.y = -0.34 + on * Math.abs(Math.sin(t * 9 + i)) * 0.02;
    });
    beads.current.forEach((b, i) => {
      const lane = i % 3;
      const on = act * (lane === 1 || many ? 1 : 0);
      const k = (t * 0.7 + Math.floor(i / 3) / 3 + lane * 0.13) % 1;
      strand()[lane].curve.getPoint(k, v);
      b!.position.copy(v);
      b!.scale.setScalar(Math.max(0.001, on * Math.sin(k * Math.PI)));
    });
  });
  return (
    <group rotation={[0.16, -0.26, 0]}>
      <mesh geometry={spoolBase()} material={mat.toy} castShadow receiveShadow />
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <mesh ref={(m) => { sp.current[i] = m; }} geometry={spool()[i]} material={mat.toy} position={[(i - 1) * 0.88, -0.34, 0.05]} castShadow receiveShadow />
          <mesh geometry={strand()[i].geo} material={mat.clean} />
        </group>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} ref={(m) => { beads.current[i] = m; }} geometry={bead()} material={mat.glow} />
      ))}
    </group>
  );
}
useGLTF.preload(KNIGHT_URL);
