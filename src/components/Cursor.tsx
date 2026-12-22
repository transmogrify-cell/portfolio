"use client";
import { useEffect, useRef, useState } from "react";
import { clamp, damp } from "@/lib/base";
import { onTick, pointer } from "@/lib/ticker";

/** A glass bead that trails the real pointer. It stretches with speed and names what a click will do. */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [word, setWord] = useState("");
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const b = el.current!;
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let s = 0;
    let turn = 0;
    let last = "";
    let ring = 0;
    return onTick((_, dt) => {
      const over = pointer.seen ? (document.elementFromPoint(pointer.x, pointer.y) as HTMLElement | null) : null;
      const w = over?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
      const link = !w && !!over?.closest("a,button,[role=button],label,summary");
      if (w !== last) setWord((last = w));
      const px = x;
      const py = y;
      x = damp(x, pointer.x, 16, dt);
      y = damp(y, pointer.y, 16, dt);
      const vx = (x - px) / dt;
      const vy = (y - py) / dt;
      const sp = clamp(Math.hypot(vx, vy) / 2600);
      if (sp > 0.02) turn = Math.atan2(vy, vx);
      ring = damp(ring, link ? 1.55 : w ? 0 : 1, 12, dt);
      s = damp(s, pointer.seen && pointer.x > -900 ? 1 : 0, 9, dt);
      b.style.opacity = String(s);
      b.style.transform = `translate3d(${x}px,${y}px,0)`;
      const drop = b.firstElementChild as HTMLElement;
      drop.style.transform = `rotate(${turn}rad) scale(${ring * (1 + sp * 0.6) * (pointer.down ? 0.8 : 1)},${ring * (1 - sp * 0.35) * (pointer.down ? 0.8 : 1)})`;
    }, 40);
  }, []);
  return (
    <div ref={el} className="cursor" aria-hidden>
      <i />
      <b data-on={!!word}>{word}</b>
    </div>
  );
}
