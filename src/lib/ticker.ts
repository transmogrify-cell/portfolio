"use client";
/** One animation loop for the whole page, so scroll, snow and 3D always agree on the frame. */
type Fn = (t: number, dt: number) => void;
type Entry = { fn: Fn; order: number };

const list: Entry[] = [];
let raf = 0;
let last = 0;
let slow = 0;

/** 1 is full quality. Drops when frames keep arriving late, so weak devices stay smooth. */
export const quality = { level: 1 };

function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const gap = last ? now - last : 16;
  last = now;
  if (gap < 250) {
    slow += ((gap > 24 ? 1 : 0) - slow) * 0.02;
    if (slow > 0.55 && quality.level > 0.45) {
      quality.level = Math.max(0.45, quality.level - 0.2);
      slow = 0.1;
    }
  }
  const dt = Math.min(0.05, gap / 1000);
  for (const e of [...list]) e.fn(now / 1000, dt);
}

export function onTick(fn: Fn, order = 10) {
  const e = { fn, order };
  list.push(e);
  list.sort((a, b) => a.order - b.order);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  return () => {
    const i = list.indexOf(e);
    if (i >= 0) list.splice(i, 1);
    if (!list.length) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

/** The pointer, shared by everything that reacts to it. Speeds are in px per second. */
export const pointer = { x: -999, y: -999, vx: 0, vy: 0, down: false, touch: false, seen: false, at: 0 };

if (typeof window !== "undefined") {
  const move = (e: PointerEvent) => {
    const now = performance.now();
    const dt = Math.max(8, now - pointer.at) / 1000;
    if (pointer.seen && dt < 0.2) {
      pointer.vx = pointer.vx * 0.5 + ((e.clientX - pointer.x) / dt) * 0.5;
      pointer.vy = pointer.vy * 0.5 + ((e.clientY - pointer.y) / dt) * 0.5;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.touch = e.pointerType === "touch";
    pointer.at = now;
    pointer.seen = true;
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", (e) => { move(e); pointer.down = true; }, { passive: true });
  const up = () => { pointer.down = false; if (pointer.touch) { pointer.x = pointer.y = -999; pointer.seen = false; } };
  addEventListener("pointerup", up, { passive: true });
  addEventListener("pointercancel", up, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = pointer.y = -999; pointer.seen = false; });
}
