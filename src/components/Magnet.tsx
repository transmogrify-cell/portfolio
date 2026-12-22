"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { clamp, damp } from "@/lib/base";
import { onTick, pointer } from "@/lib/ticker";
import { useSky } from "@/sky/store";

/** Pulls its child toward a nearby pointer. Does nothing on touch or with motion off. */
export function Magnet({ children, pull = 0.28, reach = 70, className = "" }: { children: ReactNode; pull?: number; reach?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!;
    let x = 0;
    let y = 0;
    return onTick((_, dt) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = pointer.x - cx;
      const dy = pointer.y - cy;
      const gap = Math.max(Math.abs(dx) - r.width / 2, Math.abs(dy) - r.height / 2);
      const on = pointer.seen && gap < reach && useSky.getState().motion ? 1 - clamp(gap / reach) : 0;
      x = damp(x, dx * pull * on, 10, dt);
      y = damp(y, dy * pull * on, 10, dt);
      if (Math.abs(x) + Math.abs(y) < 0.05 && !on) {
        if (el.firstElementChild) (el.firstElementChild as HTMLElement).style.translate = "";
        return;
      }
      (el.firstElementChild as HTMLElement).style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    }, 26);
  }, [pull, reach]);
  return <span ref={ref} className={`inline-flex ${className}`}>{children}</span>;
}
