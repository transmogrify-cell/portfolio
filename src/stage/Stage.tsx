"use client";
import { Canvas, advance, createPortal, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { onTick, quality } from "@/lib/ticker";
import { useSky } from "@/sky/store";
import { monthOf } from "@/sky/months";
import { frame } from "./frame";
import { tickMaterials } from "./materials";
import { makeStudio } from "./studio";
import { scenes } from "./scenes";
import { useSlots, type Slot } from "./slots";

const touch = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;
/** Extra canvas above and below the screen, so fast touch scrolling never shows an edge. */
const OVER = touch ? 120 : 0;

function View({ slot, env }: { slot: Slot; env: THREE.Texture }) {
  const scene = useMemo(() => new THREE.Scene(), []);
  const camera = useMemo(() => new THREE.PerspectiveCamera(30, 1, 0.1, 100), []);
  const Scene = scenes[slot.kind];
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = 0.62;
    camera.position.set(0, 0, 6);
  }, [scene, env, camera]);
  if (!Scene) return null;
  return createPortal(
    <>
      <Draw slot={slot} scene={scene} camera={camera} />
      <Suspense fallback={null}>
        <Scene slot={slot} />
      </Suspense>
    </>,
    scene,
    { camera, scene },
  );
}

function Draw({ slot, scene, camera }: { slot: Slot; scene: THREE.Scene; camera: THREE.PerspectiveCamera }) {
  const gl = useThree((s) => s.gl);
  const warm = useRef(false);
  useEffect(() => {
    slot.live.visible = false;
  }, [slot]);
  // Runs after every scene has updated itself (those use priority 0).
  useFrame(() => {
    const r = slot.el.getBoundingClientRect();
    const near = r.bottom > -OVER - 40 && r.top < innerHeight + OVER + 40 && r.width > 4 && slot.live.hidden !== true;
    slot.live.visible = near;
    if (!warm.current && scene.children.length > 0) {
      warm.current = true;
      gl.compile(scene, camera);
    }
    if (!near) return;
    const x = r.left;
    const y = frame.h - (r.bottom - frame.top);
    const aspect = r.width / r.height;
    if (Math.abs(camera.aspect - aspect) > 0.001) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    gl.setViewport(x, y, r.width, r.height);
    gl.setScissor(Math.max(0, x), Math.max(0, y), r.width, r.height);
    gl.setScissorTest(true);
    gl.render(scene, camera);
    gl.setScissorTest(false);
    frame.drawn++;
  }, 2);
  return null;
}

function Loop({ wrap }: { wrap: HTMLDivElement }) {
  const { gl, setDpr } = useThree();
  const last = useRef({ q: 1, cleared: false });
  useEffect(() => {
    gl.autoClear = false;
    return onTick((t) => advance(t), 30);
  }, [gl]);
  // Runs before everything else in the frame.
  useFrame((_, dt) => {
    const slots = useSlots.getState().slots;
    let pin = false;
    if (touch)
      for (const s of slots)
        if (s.pinned && s.live.visible) {
          const r = s.el.getBoundingClientRect();
          if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) pin = true;
        }
    const mode = touch && !pin ? "flow" : "fixed";
    if (wrap.dataset.mode !== mode) wrap.dataset.mode = mode;
    if (mode === "flow") wrap.style.transform = `translate3d(0,${scrollY - OVER}px,0)`;
    else wrap.style.transform = OVER ? `translate3d(0,${-OVER}px,0)` : "none";
    frame.top = -OVER;
    frame.h = wrap.offsetHeight;
    frame.w = wrap.offsetWidth;
    frame.drawn = 0;
    frame.dpr = gl.getPixelRatio();
    if (quality.level !== last.current.q) {
      last.current.q = quality.level;
      setDpr(Math.max(1, Math.min(devicePixelRatio, touch ? 1.75 : 1.8) * Math.max(0.6, quality.level)));
    }
    gl.setViewport(0, 0, frame.w, frame.h);
    gl.setScissorTest(false);
    gl.clear(true, true, true);
    const s = useSky.getState();
    tickMaterials(monthOf(s.month), dt);
  }, 1);
  return null;
}

function Slots() {
  const slots = useSlots((s) => s.slots);
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => makeStudio(gl), [gl]);
  useEffect(() => {
    const id = requestAnimationFrame(() => useSlots.setState({ ready: true }));
    return () => cancelAnimationFrame(id);
  }, []);
  return slots.map((s) => <View key={s.id} slot={s} env={env} />);
}

export default function Stage() {
  const [wrap, setWrap] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setWrap} className="stage" data-mode="fixed" aria-hidden style={{ height: `calc(100lvh + ${OVER * 2}px)` }}>
      {wrap && (
        <Canvas
          frameloop="never"
          flat={false}
          events={undefined}
          dpr={[1, touch ? 1.75 : 1.8]}
          gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.02 }}
          shadows={touch ? false : { type: THREE.PCFShadowMap }}
          resize={{ scroll: false, debounce: { scroll: 0, resize: 80 } }}
          style={{ pointerEvents: "none" }}
        >
          <Loop wrap={wrap} />
          <Slots />
        </Canvas>
      )}
    </div>
  );
}
