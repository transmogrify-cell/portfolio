import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { clamp, damp } from "@/lib/base";
import { useSky } from "@/sky/store";

export type Live = { act: boolean; visible?: unknown; [k: string]: unknown };
export type ToyProps = { live: Live };
type Step = { t: number; dt: number; act: number; run: number };

/** Runs a toy: `act` eases to 1 while it is hovered, `run` counts the seconds since it started. */
export function useAct(live: Live, fn: (s: Step) => void) {
  const st = useRef({ act: 0, run: 0 });
  useFrame((s, delta) => {
    if (live.visible === false) return;
    const dt = Math.min(delta, 0.05);
    const o = st.current;
    const still = !useSky.getState().motion;
    o.act = still ? 0 : damp(o.act, live.act ? 1 : 0, live.act ? 7 : 4, dt);
    if (live.act && !still) o.run += dt;
    else if (o.act < 0.02) o.run = 0;
    fn({ t: still ? 1.2 : s.clock.elapsedTime, dt, act: o.act, run: o.run });
  });
}

/** Progress of one part of a timeline, eased. */
export const seg = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
/** Overshoots a little, for things that pop. */
export const pop = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a));
  return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
};
export const lazy = <T,>(f: () => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};
export const put = (o: THREE.Object3D | null, x: number, y: number, z: number) => o?.position.set(x, y, z);
