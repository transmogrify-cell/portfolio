"use client";
import type { RefObject } from "react";
import type { SlotLive } from "./slots";

/** Handlers that tell a slot where the pointer is inside an element. */
export const useHover = (live: RefObject<SlotLive | null>, onAct?: (on: boolean) => void) => ({
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
    const l = live.current;
    if (!l || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    l.px = ((e.clientX - r.left) / r.width) * 2 - 1;
    l.py = 1 - ((e.clientY - r.top) / r.height) * 2;
    l.over = true;
    e.currentTarget.style.setProperty("--px", l.px.toFixed(3));
    e.currentTarget.style.setProperty("--py", l.py.toFixed(3));
  },
  onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
    if (!live.current || e.pointerType === "touch") return;
    live.current.act = true;
    onAct?.(true);
  },
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
    if (!live.current) return;
    live.current.over = false;
    if (e.pointerType !== "touch") live.current.act = false;
    e.currentTarget.style.setProperty("--px", "0");
    e.currentTarget.style.setProperty("--py", "0");
    onAct?.(false);
  },
  onFocus: () => {
    if (live.current) live.current.act = true;
    onAct?.(true);
  },
  onBlur: () => {
    if (live.current) live.current.act = false;
    onAct?.(false);
  },
});
