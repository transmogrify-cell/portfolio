import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { arms } from "@/content/skills";
import { damp } from "@/lib/base";
import { useSky } from "@/sky/store";
import { build, type Part } from "../kit";
import { lazy } from "../act";
import type { Slot } from "../slots";
import { Lights, shadowTexture } from "./ToyScene";

type V3 = [number, number, number];
/** A six-sided bar with a pointed end, growing up from the origin. */
const bar = (r: number, len: number) => {
  const g = new THREE.LatheGeometry([[0.0001, 0], [r, 0], [r, len - r * 1.7], [0.0001, len]].map(([x, y]) => new THREE.Vector2(x, y)), 6);
  return g.toNonIndexed();
};
const flat = (g: THREE.BufferGeometry) => {
  g.computeVertexNormals();
  return g;
};
const TIPS = [
  { y: 0.66, len: 0.5 }, { y: 1.04, len: 0.42 }, { y: 1.38, len: 0.29 },
];
/** Six gem positions on each arm, two per pair of twigs, in the order of its skills. */
const gems: V3[] = TIPS.flatMap(({ y, len }) => [-1, 1].map((s) => [Math.sin((s * Math.PI) / 3) * (len + 0.05), y + Math.cos(Math.PI / 3) * (len + 0.05), 0] as V3));

const armGeo = lazy(() => {
  const parts: Part[] = [{ g: flat(bar(0.092, 1.86)), c: "#fff" }];
  for (const { y, len } of TIPS) for (const s of [-1, 1]) parts.push({ g: flat(bar(0.062, len)), c: "#fff", p: [0, y, 0], r: [0, 0, (-s * Math.PI) / 3] });
  return build(parts);
});
const heart = lazy(() => {
  const hex = (r: number, h: number) => flat(new THREE.CylinderGeometry(r * 0.9, r, h, 6).toNonIndexed());
  return build([
    { g: hex(0.46, 0.13), c: "#fff", r: [Math.PI / 2, 0, 0], p: [0, 0, 0.03] },
    { g: hex(0.28, 0.13), c: "#fff", r: [Math.PI / 2, 0, 0], p: [0, 0, 0.13] },
    { g: hex(0.13, 0.1), c: "#fff", r: [Math.PI / 2, 0, 0], p: [0, 0, 0.21] },
  ]);
});
const gemGeo = lazy(() => new THREE.OctahedronGeometry(0.095, 0));
const ICE = new THREE.Color("#EAF5FF");

const iceMat = () => new THREE.MeshPhysicalMaterial({ color: ICE.clone(), roughness: 0.08, envMapIntensity: 3, transparent: true, opacity: 0.84, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 560, emissive: "#86B4FF", emissiveIntensity: 0.3, flatShading: true });
const HUSH = new THREE.Color("#86B4FF");

/** An ice crystal that works as a dial: the chosen arm turns to face the list. */
export function Flake({ slot }: { slot: Slot }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const spin = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const gem = useRef<(THREE.Mesh | null)[][]>(arms.map(() => []));
  const mats = useMemo(() => arms.map(iceMat), []);
  const mid = useMemo(() => iceMat(), []);
  const gemMats = useMemo(() => arms.map((a) => new THREE.MeshPhysicalMaterial({ color: a.colour, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, flatShading: true, emissive: a.colour, emissiveIntensity: 0.25 })), []);
  const tints = useMemo(() => arms.map((a) => new THREE.Color(a.colour)), []);
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ map: shadowTexture(), color: "#5E7BFF", transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  const st = useRef({ a: 0, v: 0, on: arms.map(() => 0), p: new THREE.Vector3() });
  useFrame((s, d) => {
    const l = slot.live;
    if (l.visible === false) return;
    const dt = Math.min(d, 0.05);
    const still = !useSky.getState().motion;
    const o = st.current;
    const pick = (l.arm as number) ?? 0;
    const face = (l.face as number) ?? -Math.PI / 2;
    camera.fov = 26;
    camera.position.set(0, 0, 9.3 / Math.min(1, camera.aspect));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // Arms sit clockwise from the top. Turn the shortest way until the chosen one points at the list.
    const goal = face + pick * (Math.PI / 3);
    let gap = (goal - o.a) % (Math.PI * 2);
    if (gap > Math.PI) gap -= Math.PI * 2;
    if (gap < -Math.PI) gap += Math.PI * 2;
    if (still) o.a += gap;
    else {
      o.v += (gap * 46 - o.v * 9.5) * dt;
      o.a += o.v * dt;
    }
    spin.current!.rotation.z = o.a;
    const t = s.clock.elapsedTime;
    tilt.current!.rotation.x = damp(tilt.current!.rotation.x, (l.over ? -l.py * 0.45 : 0) + (still ? 0 : Math.sin(t * 0.6) * 0.09), 4, dt);
    tilt.current!.rotation.y = damp(tilt.current!.rotation.y, (l.over ? l.px * 0.5 : 0) + (still ? 0 : Math.cos(t * 0.47) * 0.13), 4, dt);
    glow.color.lerp(tints[pick], 1 - Math.exp(-4 * dt));
    arms.forEach((_, i) => {
      o.on[i] = damp(o.on[i], i === pick ? 1 : 0, 6, dt);
      const m = mats[i];
      m.color.copy(ICE).lerp(tints[i], 0.12 + o.on[i] * 0.62);
      m.emissive.copy(HUSH).lerp(tints[i], o.on[i]);
      m.emissiveIntensity = 0.3 + o.on[i] * 0.5;
      gem.current[i].forEach((g, j) => {
        const hot = i === pick && l.skill === j;
        const k = damp(g!.scale.x, (0.8 + o.on[i] * 0.55) * (hot ? 1.75 : 1), 9, dt);
        g!.scale.setScalar(k);
        if (!still) g!.rotation.y = t * (hot ? 4 : 0.8) + j;
      });
    });
  });
  return (
    <>
      <Lights />
      <mesh material={glow} position={[0, 0, -1]} scale={5}>
        <planeGeometry />
      </mesh>
      <group ref={tilt}>
        <group ref={spin}>
          <mesh geometry={heart()} material={mid} />
          {arms.map((a, i) => (
            <group key={a.id} rotation-z={-i * (Math.PI / 3)}>
              <mesh geometry={armGeo()} material={mats[i]} />
              {gems.map((p, j) => (
                <mesh key={j} ref={(m) => { gem.current[i][j] = m; }} geometry={gemGeo()} material={gemMats[i]} position={p} />
              ))}
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
