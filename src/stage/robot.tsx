import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type Ref } from "react";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { asset } from "@/lib/base";
import { useSky } from "@/sky/store";
import { dusted } from "./materials";

const URL = asset("/models/robot.glb");
export type Clip = "Dance" | "Death" | "Idle" | "Jump" | "No" | "Running" | "Sitting" | "Standing" | "ThumbsUp" | "Walking" | "Wave" | "Yes";
const ONCE = new Set<Clip>(["Death", "Jump", "No", "Sitting", "Standing", "ThumbsUp", "Wave", "Yes"]);
export type RobotHandle = { play: (c: Clip, then?: Clip) => void; clip: Clip; speed: number };

let skin: Record<string, THREE.Material> | null = null;
const skins = () =>
  (skin ??= {
    Main: dusted(new THREE.MeshStandardMaterial({ color: "#C3F22B", roughness: 0.32 }), 0.45, 1.4),
    Grey: new THREE.MeshStandardMaterial({ color: "#4636E8", roughness: 0.36 }),
    Black: new THREE.MeshStandardMaterial({ color: "#14123A", roughness: 0.2 }),
  });

/** The robot, one unit tall, standing on y = 0 and facing +z. */
export function Robot({ handle, first = "Idle", visible, ...rest }: { handle?: Ref<RobotHandle>; first?: Clip; visible?: () => boolean } & Record<string, unknown>) {
  const gltf = useGLTF(URL);
  const root = useRef<THREE.Group>(null);
  const model = useMemo(() => {
    const m = clone(gltf.scene) as THREE.Group;
    m.traverse((o) => {
      const k = o as THREE.Mesh;
      if (!k.isMesh) return;
      k.material = skins()[(k.material as THREE.Material).name] ?? k.material;
      k.castShadow = true;
      k.receiveShadow = true;
      k.frustumCulled = false;
    });
    // Measured from the rigid parts: the hands are skinned, so their raw size means nothing.
    m.updateMatrixWorld(true);
    const box = new THREE.Box3();
    m.traverse((o) => {
      const k = o as THREE.Mesh;
      if (k.isMesh && !(k as THREE.SkinnedMesh).isSkinnedMesh) box.expandByObject(k);
    });
    const s = 1 / (box.max.y - box.min.y);
    m.scale.multiplyScalar(s);
    m.position.y = -box.min.y * s;
    return m;
  }, [gltf]);
  const { actions, mixer } = useAnimations(gltf.animations, root);
  const api = useRef<RobotHandle>({ play: () => {}, clip: first, speed: 1 });

  useEffect(() => {
    const a = api.current;
    let back: Clip = first;
    a.play = (c, then) => {
      const next = actions[c];
      if (!next) return;
      const prev = actions[a.clip];
      if (then) back = then;
      else if (!ONCE.has(c)) back = c;
      if (a.clip === c && !ONCE.has(c)) return;
      a.clip = c;
      next.reset();
      next.setLoop(ONCE.has(c) ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = true;
      next.enabled = true;
      next.setEffectiveWeight(1).fadeIn(0.22).play();
      if (prev && prev !== next) prev.fadeOut(0.22);
    };
    const done = () => {
      if (a.clip === "Death" || a.clip === "Sitting") return;
      const was = a.clip;
      a.clip = was;
      a.play(back);
    };
    mixer.addEventListener("finished", done);
    actions[first]?.reset().play();
    a.clip = first;
    if (typeof handle === "function") handle(a);
    else if (handle) handle.current = a;
    return () => mixer.removeEventListener("finished", done);
  }, [actions, mixer, first, handle]);

  useFrame(() => {
    const on = useSky.getState().motion && (visible?.() ?? true);
    mixer.timeScale = on ? api.current.speed : 0;
  }, -1);

  return (
    <group {...rest}>
      <group ref={root}>
        <primitive object={model} />
      </group>
    </group>
  );
}
useGLTF.preload(URL);
