import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { damp, seeded } from "@/lib/base";
import { moonPhase } from "@/lib/moon";
import { useSky } from "@/sky/store";
import type { Slot } from "../slots";
import { shadowTexture } from "./ToyScene";

function paint() {
  const W = 1024;
  const H = 512;
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  };
  const colour = mk();
  const bump = mk();
  const g = colour.getContext("2d")!;
  const b = bump.getContext("2d")!;
  g.fillStyle = "#F1EAFB";
  g.fillRect(0, 0, W, H);
  b.fillStyle = "#888";
  b.fillRect(0, 0, W, H);
  const r = seeded(21);
  const spot = (c: CanvasRenderingContext2D, x: number, y: number, rad: number, inner: string, outer: string) => {
    // Stretched near the poles, so craters stay round once the picture is wrapped on a ball.
    const sx = 1 / Math.max(0.25, Math.sin((y / H) * Math.PI));
    for (const dx of [0, -W, W]) {
      c.save();
      c.translate(x + dx, y);
      c.scale(sx, 1);
      const m = c.createRadialGradient(0, 0, 0, 0, 0, rad);
      m.addColorStop(0, inner);
      m.addColorStop(1, outer);
      c.fillStyle = m;
      c.beginPath();
      c.arc(0, 0, rad, 0, 7);
      c.fill();
      c.restore();
    }
  };
  for (const [x, y, s] of [[300, 170, 74], [368, 150, 52], [236, 210, 60], [420, 215, 44], [330, 245, 50], [190, 270, 40], [250, 140, 40]]) for (let i = 0; i < 5; i++) spot(g, x + (r() - 0.5) * 60, y + (r() - 0.5) * 46, s * (0.5 + r() * 0.6), "rgba(70,56,186,.5)", "rgba(70,56,186,0)");
  for (let i = 0; i < 90; i++) {
    const x = r() * W;
    const y = 40 + r() * (H - 80);
    const s = 4 + r() ** 3 * 30;
    spot(g, x, y, s, "rgba(168,156,232,.5)", "rgba(206,198,250,.12)");
    spot(b, x, y, s * 1.16, "rgba(255,255,255,0)", "rgba(255,255,255,.5)");
    spot(b, x, y, s, "rgba(20,20,20,.9)", "rgba(90,90,90,.2)");
  }
  const t = new THREE.CanvasTexture(colour);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  const u = new THREE.CanvasTexture(bump);
  u.wrapS = THREE.RepeatWrapping;
  return { t, u };
}

/** Tonight's moon, lit from the side the sun is really on. */
export function Moon({ slot }: { slot: Slot }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const ball = useRef<THREE.Mesh>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const { t, u } = useMemo(() => paint(), []);
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ map: shadowTexture(), color: "#5B57FF", transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  // Darker and bluer toward its edge, so even a full moon reads as a ball.
  const skin = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: u, bumpScale: 6, roughness: 0.95, envMapIntensity: 0.2 });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight *= mix(vec3(.10,.09,.44), vec3(1.), pow(clamp(dot(normalize(vNormal), normalize(vViewPosition)),0.,1.), .8));\n#include <opaque_fragment>");
    };
    return m;
  }, [t, u]);
  const turn = useRef({ x: 0, y: 0 });
  useFrame((s, d) => {
    if (slot.live.visible === false) return;
    camera.fov = 22;
    camera.position.set(0, 0, 7.6);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const a = moonPhase() * Math.PI * 2;
    sun.current!.position.set(Math.sin(a) * 5, 1.1, -Math.cos(a) * 5);
    const o = turn.current;
    const still = !useSky.getState().motion;
    const l = slot.live;
    o.y = damp(o.y, ((l.spin as number) ?? 0) + (l.over ? l.px * 0.5 : 0), 4, d);
    o.x = damp(o.x, l.over ? -l.py * 0.3 : 0, 4, d);
    ball.current!.rotation.set(o.x + 0.1, -1.95 + o.y + (still ? 0 : Math.sin(s.clock.elapsedTime * 0.25) * 0.06), 0.12);
  });
  return (
    <>
      <ambientLight intensity={0.16} color="#6A78FF" />
      <directionalLight ref={sun} intensity={2.7} color="#FFF1D8" />
      <directionalLight position={[-4, -1.4, -2.6]} intensity={2.2} color="#4B5CFF" />
      <mesh scale={3.45} position={[0, 0, -1.4]} material={halo}>
        <planeGeometry />
      </mesh>
      <mesh ref={ball}>
        <sphereGeometry args={[1.12, 72, 48]} />
        <primitive object={skin} attach="material" />
      </mesh>
    </>
  );
}
