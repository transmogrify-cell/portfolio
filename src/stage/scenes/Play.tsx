import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { damp, seeded } from "@/lib/base";
import { useSky } from "@/sky/store";
import { lazy } from "../act";
import { ball, build, C, cyl, ring, rbox, type Part } from "../kit";
import { mat, sign } from "../materials";
import { Robot, type Clip, type RobotHandle } from "../robot";
import type { Slot } from "../slots";
import { pine } from "../toys/a";
import { Lights } from "./ToyScene";

const TALL = 1.5;
const FLOOR = -1.02;
const stage = lazy(() => {
  const r = seeded(8);
  const parts: Part[] = [
    { g: cyl(2.25, 0.3, 80, 0.1), c: "#FFFFFF", p: [0, FLOOR - 0.15, 0], s: [1, 1, 0.62] },
    { g: cyl(2.28, 0.2, 80, 0.06), c: C.violet, p: [0, FLOOR - 0.34, 0], s: [1, 1, 0.62] },
    { g: ring(2.27, 0.05, Math.PI * 2, 12, 90), c: C.lime, p: [0, FLOOR - 0.24, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.62, 1] },
  ];
  for (let i = 0; i < 6; i++) parts.push({ g: ball(0.2 + r() * 0.16, 20, 14), c: "#FFFFFF", p: [(i % 2 ? 1 : -1) * (1.5 + r() * 0.45), FLOOR + 0.02, -0.35 - r() * 0.5], s: [1.3, 0.7, 1] });
  return build(parts);
});
const pile = lazy(() => build([...[[0, 0], [0.2, 0.02], [-0.19, 0.03], [0.1, 0.16], [-0.1, 0.16], [0.01, 0.3]].map(([x, y], i) => ({ g: ball(0.115, 20, 14), c: "#fff", p: [x, y, i % 2 ? 0.05 : 0] as [number, number, number] }))]));
const snowGeo = lazy(() => new THREE.IcosahedronGeometry(0.1, 2));
const bitGeo = lazy(() => new THREE.IcosahedronGeometry(0.035, 0));
const board = lazy(() => build([{ g: rbox(0.06, 0.7, 0.06, 0.02, 1), c: C.wood, p: [0, 0.35, 0] }, { g: rbox(0.72, 0.34, 0.07, 0.05, 2), c: C.coral, p: [0, 0.72, 0.02] }]));

type Throw = { on: boolean; t: number; from: THREE.Vector3; to: THREE.Vector3; hit: boolean; high: boolean };
const BALLS = 10;
const BITS = 90;

/** Throw snowballs at the robot. It walks about, minds being hit, and dances if you ask. */
export function Play({ slot }: { slot: Slot }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const bot = useRef<THREE.Group>(null);
  const handle = useRef<RobotHandle>(null);
  const cap = useRef<THREE.Mesh>(null);
  const balls = useRef<(THREE.Mesh | null)[]>([]);
  const bits = useRef<THREE.InstancedMesh>(null);
  const throws = useMemo<Throw[]>(() => Array.from({ length: BALLS }, () => ({ on: false, t: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), hit: false, high: false })), []);
  const dust = useMemo(() => Array.from({ length: BITS }, () => ({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), life: 0 })), []);
  const st = useRef({ x: 0, dir: 1, face: 0, cap: 0, next: 0, dust: 0, streak: 0, busy: 0, wait: 2 });
  const words = (slot.props.sign as string) ?? "Be nice";
  const label = useMemo(() => new THREE.MeshBasicMaterial({ map: sign(words, { w: 260, h: 110, fg: "#FFFFFF", size: 62, weight: 780 }), transparent: true, toneMapped: false }), [words]);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const o3 = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const l = slot.live;
    l.play = (c: Clip) => {
      const s = st.current;
      s.busy = c === "Dance" ? 3.4 : c === "Death" ? 2.2 : c === "Running" ? 0 : 1.7;
      handle.current?.play(c, "Idle");
      if (c === "Dance" || c === "Jump") s.cap = 0;
    };
    l.throw = (nx: number, ny: number) => {
      const s = st.current;
      const b = throws[s.next++ % BALLS];
      ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const k = (0.12 - ray.ray.origin.z) / ray.ray.direction.z;
      b.to.copy(ray.ray.origin).addScaledVector(ray.ray.direction, k);
      b.from.set(nx * 1.1, -1.5, 4.4);
      b.on = true;
      b.t = 0;
    };
    l.toss = () => {
      const p = new THREE.Vector3(st.current.x, FLOOR + TALL * (0.45 + Math.random() * 0.45), 0.12).project(camera);
      (l.throw as (x: number, y: number) => void)(p.x, p.y);
    };
    return () => { delete l.play; delete l.throw; delete l.toss; };
  }, [slot, camera, ray, throws]);

  useFrame((s, d) => {
    const l = slot.live;
    if (l.visible === false) return;
    const dt = Math.min(d, 0.05);
    const still = !useSky.getState().motion;
    const o = st.current;
    const portrait = Math.min(1, camera.aspect / 1.15);
    camera.fov = 30;
    camera.position.set((l.over ? l.px : 0) * 0.25, 0.4, 7 / portrait);
    camera.lookAt(0, -0.22, 0);
    camera.updateProjectionMatrix();

    // Wandering
    const h = handle.current;
    const free = o.busy <= 0;
    o.busy = Math.max(0, o.busy - dt);
    if (h && free && !still) {
      o.wait -= dt;
      const walk = o.wait < 0;
      if (o.wait < -2.6) o.wait = 1.4 + Math.random() * 2;
      if (walk) {
        if (Math.abs(o.x) > 1.05 && Math.sign(o.x) === o.dir) o.dir *= -1;
        const quick = o.streak > 2;
        o.x += o.dir * dt * (quick ? 0.95 : 0.5);
        h.play(quick ? "Running" : "Walking");
        h.speed = quick ? 1.05 : 0.95;
      } else {
        if (h.clip === "Walking" || h.clip === "Running") h.play("Idle");
        h.speed = 1;
        if (o.wait > 1 && Math.random() < 0.004) o.dir *= -1;
      }
      o.face = damp(o.face, walk ? o.dir * 1.15 : (l.over ? l.px * 0.5 : 0), 6, dt);
    } else o.face = damp(o.face, 0, 8, dt);
    bot.current!.position.x = o.x;
    bot.current!.rotation.y = o.face;
    cap.current!.scale.setScalar(damp(cap.current!.scale.x, Math.max(0.001, Math.min(1, o.cap / 4)), 9, dt));
    cap.current!.position.y = TALL * 0.985;

    const burst = (at: THREE.Vector3, n: number) => {
      for (let i = 0; i < n; i++) {
        const q = dust[o.dust++ % BITS];
        q.p.copy(at);
        q.v.set((Math.random() - 0.5) * 3.2, Math.random() * 2.6, (Math.random() - 0.2) * 2.4);
        q.life = 0.9 + Math.random() * 0.5;
      }
    };
    throws.forEach((b, i) => {
      const m = balls.current[i]!;
      m.visible = b.on;
      if (!b.on) return;
      b.t += dt / 0.42;
      const k = Math.min(1, b.t);
      m.position.lerpVectors(b.from, b.to, k);
      m.position.y += Math.sin(k * Math.PI) * 0.55;
      m.rotation.set(k * 9, k * 6, 0);
      if (b.t < 1) return;
      b.on = false;
      const dx = Math.abs(b.to.x - o.x);
      const dy = b.to.y - FLOOR;
      const hit = dx < (dy > TALL * 0.55 ? 0.52 : 0.4) && dy > 0.02 && dy < TALL + 0.12;
      burst(m.position, hit ? 26 : 14);
      if (hit && h) {
        o.streak++;
        if (dy > TALL * 0.55) o.cap = Math.min(5, o.cap + 1);
        const down = o.streak % 7 === 0;
        o.busy = down ? 2.3 : 1.25;
        h.speed = 1.15;
        h.play(down ? "Death" : dy > TALL * 0.55 ? "No" : "Jump", "Idle");
        if (down) setTimeout(() => { if (handle.current?.clip === "Death") { handle.current.clip = "Idle"; handle.current.play("ThumbsUp", "Idle"); } }, 1900);
        (l.onHit as ((n: number) => void) | undefined)?.(o.streak);
      }
    });
    dust.forEach((q, i) => {
      if (q.life > 0) {
        q.life -= dt;
        q.v.y -= 7 * dt;
        q.p.addScaledVector(q.v, dt);
        if (q.p.y < FLOOR + 0.02 && Math.abs(q.p.x) < 2.2) { q.p.y = FLOOR + 0.02; q.v.multiplyScalar(0); }
      }
      o3.position.copy(q.p);
      o3.scale.setScalar(Math.max(0.0001, Math.min(1, q.life * 2)));
      o3.updateMatrix();
      bits.current!.setMatrixAt(i, o3.matrix);
    });
    bits.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <Lights size={2.6} />
      <mesh geometry={stage()} material={mat.clean} receiveShadow />
      {[[-1.72, -0.42, 1.15], [1.7, -0.5, 1.35], [1.35, -0.85, 0.85], [-1.3, -0.9, 0.9]].map(([x, z, k], i) => <mesh key={i} geometry={pine()} material={mat.toy} position={[x, FLOOR - 0.02, z]} scale={k} castShadow receiveShadow />)}
      <mesh geometry={pile()} material={mat.snow} position={[1.3, FLOOR + 0.1, 0.62]} castShadow receiveShadow />
      <mesh geometry={pile()} material={mat.snow} position={[-1.25, FLOOR + 0.1, 0.68]} rotation-y={1} castShadow receiveShadow />
      <group position={[-0.95, FLOOR, -0.8]} rotation-y={0.3} scale={1.15}>
        <mesh geometry={board()} material={mat.toy} castShadow />
        <mesh material={label} position={[0, 0.72, 0.062]}><planeGeometry args={[0.7, 0.3]} /></mesh>
      </group>
      <group ref={bot} position={[0, FLOOR, 0]}>
        <Robot handle={handle} scale={TALL} visible={() => slot.live.visible !== false} />
        <mesh ref={cap} geometry={ball(0.4, 28, 18)} material={mat.snow} scale={0.001} castShadow />
      </group>
      {Array.from({ length: BALLS }, (_, i) => <mesh key={i} ref={(m) => { balls.current[i] = m; }} geometry={snowGeo()} material={mat.snow} visible={false} castShadow />)}
      <instancedMesh ref={bits} args={[bitGeo(), mat.snow, BITS]} frustumCulled={false} />
    </>
  );
}
