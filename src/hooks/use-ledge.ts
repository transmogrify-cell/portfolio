"use client";
import { useEffect, useRef } from "react";
import { Ledge, snowfall } from "@/sky/engine";

/** Follows a rounded top edge, and leaves the steep ends bare so snow never hangs in the air. */
const rounded = (radius: number) => (w: number, _h: number, step: number) => {
  const r = Math.min(radius, w / 2);
  return Float32Array.from({ length: Math.ceil(w / step) + 1 }, (_, i) => {
    const x = Math.min(i * step, w - i * step);
    if (x < r * 0.2) return NaN;
    return x >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - x) ** 2));
  });
};

/** Lets snow, petals and lamps settle on the top edge of an element. It must be positioned. */
export function useLedge<T extends HTMLElement>(max = 8, radius = 0) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!ref.current) return;
    return snowfall.add(new Ledge(ref.current, { max, profile: radius ? rounded(radius) : undefined }));
  }, [max, radius]);
  return ref;
}
