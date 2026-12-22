"use client";
import { useEffect, useRef, useState } from "react";
import type { ToyId } from "@/content/projects";
import { clamp, damp, smooth } from "@/lib/base";
import { onTick } from "@/lib/ticker";
import { useSky } from "@/sky/store";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";

/** A few toys are wider than the rest and need more room. */
const ZOOM: Partial<Record<ToyId, number>> = { knight: 0.88, bus: 0.9, ship: 0.92 };

/** The project's toy, big enough to spin. It stays beside the text and acts again at each new paragraph. */
export function ProjectToy({ toy, does, shade, tint }: { toy: ToyId; does: string; shade: string; tint: string }) {
  const live = useRef<SlotLive>(null);
  const box = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const over = useRef(false);
  const until = useRef(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const q = matchMedia("(min-width: 901px)");
    const set = () => setWide(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    const b = box.current!;
    const drag = { on: false, x: 0, a: 0, v: 0, at: 0, moved: 0 };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      Object.assign(drag, { on: true, x: e.clientX, v: 0, at: performance.now(), moved: 0 });
      b.setPointerCapture(e.pointerId);
      setHeld(true);
    };
    const move = (e: PointerEvent) => {
      const l = live.current!;
      const r = b.getBoundingClientRect();
      if (e.pointerType !== "touch") {
        l.px = ((e.clientX - r.left) / r.width) * 2 - 1;
        l.py = 1 - ((e.clientY - r.top) / r.height) * 2;
      }
      if (!drag.on) return;
      const dx = ((e.clientX - drag.x) / Math.min(r.width, 700)) * 5.2;
      const now = performance.now();
      drag.v = (dx / Math.max(8, now - drag.at)) * 1000;
      drag.a += dx;
      drag.moved += Math.abs(e.clientX - drag.x);
      drag.x = e.clientX;
      drag.at = now;
    };
    const up = () => {
      if (!drag.on) return;
      drag.on = false;
      setHeld(false);
      if (performance.now() - drag.at > 90) drag.v = 0;
      if (drag.moved < 6) until.current = performance.now() + 4200;
    };
    const enter = (e: PointerEvent) => { if (e.pointerType !== "touch") { over.current = true; live.current!.over = true; } };
    const leave = () => { over.current = false; live.current!.over = false; };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("pointerenter", enter);
    b.addEventListener("pointerleave", leave);

    // Each paragraph that reaches the middle of the screen makes the toy act once more.
    const marks = [...document.querySelectorAll<HTMLElement>("[data-beat]")];
    const seen = new IntersectionObserver(
      (es) => es.forEach((e) => {
        (e.target as HTMLElement).dataset.beat = e.isIntersecting ? "on" : "";
        if (e.isIntersecting) until.current = performance.now() + 4200;
      }),
      { rootMargin: "-44% 0px -46% 0px" },
    );
    marks.forEach((m) => seen.observe(m));
    until.current = performance.now() + 5200;

    let p = -1;
    const off = onTick((_, dt) => {
      const l = live.current;
      if (!l) return;
      if (!drag.on) {
        drag.a += drag.v * dt;
        drag.v = damp(drag.v, 0, 2.6, dt);
        // Once it slows down it turns to face you again.
        if (Math.abs(drag.v) < 0.8) drag.a = damp(drag.a, Math.round(drag.a / (Math.PI * 2)) * Math.PI * 2, 2.4, dt);
      }
      const still = !useSky.getState().motion;
      l.spin = drag.a + (still ? 0 : Math.sin(scrollY / innerHeight / 1.4) * 0.42);
      l.act = !still && (over.current || performance.now() < until.current);
      const next = Number(smooth(0.06, 0.92, clamp(scrollY / innerHeight)).toFixed(4));
      if (next !== p) b.style.setProperty("--p", String((p = next)));
    }, 24);
    return () => {
      off();
      seen.disconnect();
      b.removeEventListener("pointerdown", down);
      b.removeEventListener("pointermove", move);
      b.removeEventListener("pointerup", up);
      b.removeEventListener("pointercancel", up);
      b.removeEventListener("pointerenter", enter);
      b.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="proj-stick">
      <div ref={box} className="proj-toy" data-cursor={held ? "" : "Spin me"} role="img" aria-label={`A 3D toy that ${does}`}>
        <SlotBox kind="toy" className="absolute inset-0" options={{ toy, shade, tint, zoom: ZOOM[toy] ?? 0.98 }} live={live} pinned={wide} />
      </div>
    </div>
  );
}
