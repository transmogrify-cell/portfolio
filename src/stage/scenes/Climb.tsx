import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { journey } from "@/content/journey";
import { clamp, damp, lerp, seeded, smooth } from "@/lib/base";
import { useSky } from "@/sky/store";
import { lazy } from "../act";
import { ball, build, C, cyl, rbox, type Part } from "../kit";
import { mat, sign } from "../materials";
import { Edges } from "../Edges";
import { Robot, type RobotHandle } from "../robot";
import type { Slot } from "../slots";
import { pine } from "../toys/a";

const H = 6.2;
const TURNS = 2.75;
const N = journey.length;
/** Bare radius of the mountain at a height. */
const rad = (y: number) => 0.3 + 1.22 * (1 - clamp(y / H)) ** 1.12;
const angle = (t: number) => t * TURNS * Math.PI * 2;
const pathR = (t: number) => rad(t * H) + 0.2;
/** Stops are spread so that the last one is the summit. */
export const stopAt = (i: number) => 0.035 + (i / (N - 1)) * 0.95;

const mountain = lazy(() => {
  const rows = 34;
  const cols = 34;
  const r = seeded(9);
  const pts: number[][][] = [];
  for (let j = 0; j <= rows; j++) {
    const y = (j / rows) * (H + 0.12) - 0.12;
    pts.push(Array.from({ length: cols }, (_, i) => {
      const a = (i / cols) * Math.PI * 2 + (j % 2) * 0.09;
      const n = j === rows ? 0 : (r() - 0.5) * 0.15 * (1 - (y / H) * 0.7) + Math.sin(a * 5 + y * 1.4) * 0.05 * (1 - y / H);
      const q = rad(y) + n;
      return [Math.sin(a) * q, y, Math.cos(a) * q];
    }));
  }
  const pos: number[] = [];
  const col: number[] = [];
  const low = new THREE.Color("#2508A8");
  const mid = new THREE.Color("#5A36F5");
  const top = new THREE.Color("#FFFFFF");
  const k = new THREE.Color();
  const tri = (a: number[], b: number[], c: number[]) => {
    pos.push(...a, ...b, ...c);
    const y = (a[1] + b[1] + c[1]) / 3 / H + (r() - 0.5) * 0.12;
    if (y > 0.72) k.copy(top);
    else k.copy(low).lerp(mid, clamp(y / 0.72 + (r() - 0.5) * 0.3));
    for (let i = 0; i < 3; i++) col.push(k.r, k.g, k.b);
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const n = (i + 1) % cols;
      tri(pts[j][i], pts[j][n], pts[j + 1][i]);
      tri(pts[j][n], pts[j + 1][n], pts[j + 1][i]);
    }
  for (let i = 0; i < cols; i++) tri(pts[rows][i], pts[rows][(i + 1) % cols], [0, H + 0.03, 0]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
});
const steps = lazy(() => {
  const parts: Part[] = [];
  const n = 150;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = angle(t);
    const q = pathR(t);
    parts.push({ g: rbox(0.36, 0.09, 0.3, 0.035, 2), c: i % 2 ? "#FFFFFF" : "#EDF1FF", p: [Math.sin(a) * q, t * H - 0.05, Math.cos(a) * q], r: [0, a, 0] });
  }
  return build(parts);
});
const ground = lazy(() => {
  const r = seeded(4);
  const parts: Part[] = [
    { g: ball(2.35, 56, 24), c: "#FFFFFF", p: [0, -0.2, 0], s: [1, 0.11, 1] },
    { g: ball(2.2, 40, 20), c: "#3A16D6", p: [0, -0.34, 0], s: [0.94, 0.3, 0.94] },
  ];
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28;
    parts.push({ g: ball(0.7 + r() * 0.5, 24, 14), c: "#FFFFFF", p: [Math.sin(a) * 1.62, -0.16, Math.cos(a) * 1.62], s: [0.62, 0.3, 0.5] });
  }
  return build(parts);
});
const COLOURS = { study: C.blue, build: C.coral, contest: C.yellow, work: C.mint, open: C.pink } as const;
const poles = lazy(() =>
  build(
    journey.flatMap((_, i) => {
      const t = stopAt(i);
      const a = angle(t) + 0.13 / pathR(t);
      const q = pathR(t) + (i === N - 1 ? -0.12 : 0.1);
      return [
        { g: cyl(0.014, 1.02, 10, 0.004), c: "#DDE3FF", p: [Math.sin(a) * q, t * H + 0.49, Math.cos(a) * q] as [number, number, number] },
        { g: ball(0.032, 12, 10), c: C.yellow, p: [Math.sin(a) * q, t * H + 1.01, Math.cos(a) * q] as [number, number, number] },
      ];
    }),
  ),
);
const flagGeo = lazy(() => {
  const g = new THREE.PlaneGeometry(0.5, 0.272, 10, 1);
  g.translate(0.25, 0, 0);
  return g;
});
const flagMats = lazy(() =>
  journey.map((s) => {
    const [a, b] = s.when.split(" ");
    const dark = s.kind === "contest" || s.kind === "work";
    return new THREE.MeshStandardMaterial({ map: sign(b ? `${a.slice(0, 3)} ${b.slice(2)}` : a, { w: 184, h: 100, bg: COLOURS[s.kind], fg: dark ? "#14123A" : "#FFFFFF", size: 46, weight: 780, round: 10 }), roughness: 0.6, side: THREE.DoubleSide, transparent: true });
  }),
);
const cloud = lazy(() => build([{ g: ball(0.4, 20, 14), c: "#fff" }, { g: ball(0.3, 20, 14), c: "#fff", p: [0.42, -0.06, 0.04] }, { g: ball(0.27, 20, 14), c: "#fff", p: [-0.42, -0.08, 0.02] }, { g: ball(0.2, 20, 14), c: "#fff", p: [0.72, -0.13, 0] }]));

/** The robot walks up a snow mountain as you read down the timeline, one flag per date. */
export function Climb({ slot }: { slot: Slot }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const world = useRef<THREE.Group>(null);
  const bot = useRef<THREE.Group>(null);
  const handle = useRef<RobotHandle>(null);
  const flags = useRef<(THREE.Mesh | null)[]>([]);
  const clouds = useRef<THREE.Group>(null);
  const st = useRef({ t: 0, look: 0, y: 0, face: 0, cheer: false });
  const trees = useMemo(() => {
    const r = seeded(31);
    return Array.from({ length: 15 }, (_, i) => {
      const a = (i / 15) * 6.28 + r() * 0.3;
      const q = 1.85 + r() * 0.3;
      return { p: [Math.sin(a) * q, -0.03, Math.cos(a) * q] as [number, number, number], s: 0.36 + r() * 0.36 };
    });
  }, []);
  useFrame((s, d) => {
    const l = slot.live;
    if (l.visible === false) return;
    const dt = Math.min(d, 0.05);
    const still = !useSky.getState().motion;
    const o = st.current;
    const goal = clamp(l.progress) * (stopAt(N - 1) - stopAt(0)) + stopAt(0);
    const before = o.t;
    // The robot has legs: it cannot jump to where the page is, it has to walk there.
    const pace = still ? 9 : clamp(Math.abs(goal - o.t) * 2.6, 0.02, 0.55);
    o.t += clamp(goal - o.t, -pace * dt, pace * dt);
    const speed = (o.t - before) / Math.max(dt, 0.001);
    const go = Math.abs(speed) > 0.012 && !still;
    const h = handle.current;
    if (h) {
      if (go) h.play(Math.abs(speed) > 0.16 ? "Running" : "Walking");
      else if (h.clip === "Walking" || h.clip === "Running") h.play("Idle");
      h.speed = go ? clamp(Math.abs(speed) * 12, 0.8, 1.7) : 1;
      const up = o.t > stopAt(N - 1) - 0.006;
      if (up && !o.cheer && !still) { o.cheer = true; h.play("Dance"); }
      if (!up) o.cheer = false;
    }
    const a = angle(o.t);
    const q = pathR(o.t) - (o.t > 0.97 ? smooth(0.97, 0.985, o.t) * 0.32 : 0);
    const b = bot.current!;
    b.position.set(Math.sin(a) * q, o.t * H - 0.003, Math.cos(a) * q);
    const turn = go ? (speed > 0 ? Math.PI / 2 - 0.32 : -Math.PI / 2 + 0.32) : 0.12;
    o.face = damp(o.face, turn, 6, dt);
    b.rotation.y = a + o.face;
    o.look = damp(o.look, a, still ? 60 : 4.5, dt);
    o.y = damp(o.y, o.t * H, still ? 60 : 4.5, dt);
    world.current!.rotation.y = -o.look + 0.12 + (l.over ? l.px * 0.22 : 0);
    // Far enough back that the whole width of the island stays inside the frame.
    const half = lerp(2.5, 1.25, smooth(0, 0.75, o.t));
    camera.fov = 30;
    const wide = Math.tan((camera.fov * Math.PI) / 360) * Math.min(camera.aspect, 1.25);
    const back = Math.max(half / wide, 4.4);
    camera.position.set(0, o.y + 0.5 + back * 0.09, back);
    camera.lookAt(0, o.y + lerp(0.62, 0.34, o.t), 0);
    camera.updateProjectionMatrix();
    const t = s.clock.elapsedTime;
    flags.current.forEach((f, i) => {
      if (!f) return;
      const on = o.t >= stopAt(i) - 0.012 ? 1 : 0;
      f.scale.setScalar(damp(f.scale.x, on ? 1 : 0.001, 7, dt));
      if (!still) f.rotation.y = a * 0 + (f.userData.a as number) + Math.sin(t * 2.4 + i) * 0.14;
    });
    if (!still) clouds.current!.children.forEach((c, i) => (c.position.x = (i % 2 ? 1 : -1) * (1.5 + (i % 3) * 0.16) + Math.sin(t * 0.16 + i * 2) * 0.35));
  });
  return (
    <>
      <hemisphereLight args={["#9fb0ff", "#2a0f9c", 0.55]} />
      <directionalLight position={[3, 9, 5]} intensity={1.9} color="#fff0de" />
      <directionalLight position={[-4, 3, -3]} intensity={2.2} color="#22b2ff" />
      <directionalLight position={[4, 1, -3]} intensity={1.7} color="#ff2f94" />
      <group ref={world}>
        <mesh geometry={mountain()} material={mat.flat} />
        <mesh geometry={steps()} material={mat.clean} />
        <mesh geometry={ground()} material={mat.clean} />
        <mesh geometry={poles()} material={mat.clean} />
        {journey.map((_, i) => {
          const t = stopAt(i);
          const a = angle(t) + 0.13 / pathR(t);
          const q = pathR(t) + (i === N - 1 ? -0.12 : 0.1);
          return <mesh key={i} ref={(m) => { flags.current[i] = m; if (m) m.userData.a = a; }} geometry={flagGeo()} material={flagMats()[i]} position={[Math.sin(a) * q, t * H + 0.855, Math.cos(a) * q]} rotation-y={a} scale={0.001} />;
        })}
        {trees.map((q, i) => <mesh key={i} geometry={pine()} material={mat.toy} position={q.p} scale={q.s} />)}
        <group ref={bot}><Robot handle={handle} scale={0.56} visible={() => slot.live.visible !== false} /></group>
      </group>
      <group ref={clouds}>
        {[0.9, 2.1, 3.3, 4.4, 5.3, 6.4].map((y, i) => <mesh key={i} geometry={cloud()} material={mat.snow} position={[(i % 2 ? 1 : -1) * 1.5, y, -1.9 - (i % 3) * 0.4]} scale={0.5 + (i % 3) * 0.16} />)}
      </group>
      <Edges top={0.07} bottom={0.16} left={0.05} right={0.09} />
    </>
  );
}
