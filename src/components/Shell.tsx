"use client";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { onTick } from "@/lib/ticker";
import { useSky } from "@/sky/store";

const Stage = dynamic(() => import("@/stage/Stage"), { ssr: false });

let lenis: Lenis | null = null;
/** Scrolls to a section or an offset, with the same feel as the wheel. */
export function glide(to: string | number, now = false) {
  const el = typeof to === "string" ? document.querySelector<HTMLElement>(to) : null;
  if (typeof to === "string" && !el) return false;
  const y = el ? el.getBoundingClientRect().top + scrollY - (Number(el.dataset.lift) || 0) : (to as number);
  if (lenis) lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.5, easing: (t) => 1 - (1 - t) ** 4 });
  else scrollTo({ top: y, behavior: now || !useSky.getState().motion ? "auto" : "smooth" });
  return true;
}
export const holdScroll = (on: boolean) => (on ? lenis?.stop() : lenis?.start());

/** Smooth scrolling and the 3D stage. Both start after the page is readable. */
export function Shell() {
  const [stage, setStage] = useState(false);
  const motion = useSky((s) => s.motion);
  useEffect(() => {
    const start = () => setStage(true);
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 900 }) : setTimeout(start, 250);
    return () => ("cancelIdleCallback" in window ? cancelIdleCallback(idle as number) : clearTimeout(idle as number));
  }, []);
  useEffect(() => {
    if (!motion || matchMedia("(pointer: coarse)").matches) return;
    const l = new Lenis({ lerp: 0.12, wheelMultiplier: 1, autoRaf: false });
    lenis = l;
    (window as unknown as { __lenis: Lenis }).__lenis = l;
    const off = onTick((t) => l.raf(t * 1000), 0);
    return () => {
      off();
      l.destroy();
      lenis = null;
    };
  }, [motion]);
  return stage ? <Stage /> : null;
}
