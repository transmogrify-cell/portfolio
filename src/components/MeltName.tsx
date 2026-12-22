"use client";
import { useEffect, useRef } from "react";
import { clamp, damp } from "@/lib/base";
import { letterPath, letters, LINE_H, LINE_W, LINES, nameLive } from "@/lib/name";
import { onTick, pointer } from "@/lib/ticker";
import { Ledge, snowfall } from "@/sky/engine";
import { meltOf, useSky } from "@/sky/store";

const REACH = 150;
/** From the globe outward. The glass draws the same letters with the same light, in Globe.tsx. */
const LIGHT = [
  [0, "color-mix(in oklab, var(--name) 70%, #fff)"],
  [0.3, "var(--name)"],
  [1, "var(--far)"],
] as const;

/** Rasterises a line of letters and reads where its topmost edge is in each column. */
function profile(line: number) {
  return (w: number, h: number, step: number) => {
    const n = Math.ceil(w / step) + 1;
    const c = document.createElement("canvas");
    c.width = n;
    c.height = Math.max(8, Math.ceil(h / 2));
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.scale(n / LINE_W, c.height / LINE_H);
    letters[line].forEach((l, i) => g.fill(new Path2D(letterPath(l.ch, nameLive.levels[line][i], l.x, l.scale))));
    const px = g.getImageData(0, 0, n, c.height).data;
    return Float32Array.from({ length: n }, (_, x) => {
      for (let y = 0; y < c.height; y++) if (px[(y * n + x) * 4 + 3] > 120) return (y / c.height) * h;
      return NaN;
    });
  };
}

/** The name. It melts with Delhi's temperature, and a little more under a warm cursor. */
export function MeltName({ className = "" }: { className?: string }) {
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const lights = useRef<(SVGRadialGradientElement | null)[]>([]);

  useEffect(() => {
    const row = rows.current.filter((r): r is HTMLDivElement => !!r);
    const paths = row.map((r) => [...r.querySelectorAll("path")]);
    nameLive.boxes = [row[0], row[1]];
    const ledges = row.map((r, i) => new Ledge(r, { max: clamp(r.offsetHeight * 0.1, 3.5, 15), deep: true, profile: profile(i) }));
    const off = ledges.map((l) => snowfall.add(l));
    const shown = [new Float32Array(8).fill(-1), new Float32Array(8).fill(-1)];
    let reshape = 0;
    let drip = 0;

    // The globe is the lamp in this picture: letters near it glow, and the far ones fall into shade.
    const aim = () => {
      const top = row[0].getBoundingClientRect();
      const globe = document.querySelector(".hero-spot")?.getBoundingClientRect();
      if (!top.width || !globe) return;
      const k = LINE_W / top.width;
      const x = (globe.left + globe.width / 2 - top.left) * k;
      // On a phone the globe hangs below the name, so its light is lifted to reach both lines.
      const y = Math.min((globe.top + globe.height * 0.36 - top.top) * k, LINE_H * 1.9);
      const r = Math.hypot(Math.max(x, LINE_W - x), y) * (globe.width > top.width * 0.6 ? 1.35 : 1.04);
      nameLive.light = { x, y, r };
      nameLive.version++;
      row.forEach((el, i) => {
        const g = lights.current[i];
        g?.setAttribute("cx", x.toFixed(0));
        g?.setAttribute("cy", (y - (el.getBoundingClientRect().top - top.top) * k).toFixed(0));
        g?.setAttribute("r", r.toFixed(0));
      });
    };
    aim();
    const sized = new ResizeObserver(aim);
    sized.observe(row[0]);

    const stop = onTick((t, dt) => {
      const base = meltOf(useSky.getState());
      const still = !useSky.getState().motion;
      let moved = false;
      row.forEach((r, li) => {
        const box = r.getBoundingClientRect();
        if (box.bottom < -40 || box.top > innerHeight + 40) return;
        letters[li].forEach((l, i) => {
          const cx = box.left + ((l.x + l.w / 2) / LINE_W) * box.width;
          const cy = box.top + box.height / 2;
          const d = Math.hypot(pointer.x - cx, pointer.y - cy);
          const heat = still || !pointer.seen ? 0 : clamp(1 - d / REACH) * 0.85;
          const goal = clamp(base + heat);
          const now = nameLive.levels[li];
          now[i] = still ? goal : damp(now[i], goal, goal > now[i] ? 3.2 : 0.9, dt);
          if (Math.abs(now[i] - shown[li][i]) > 0.004) {
            shown[li][i] = now[i];
            paths[li][i].setAttribute("d", letterPath(l.ch, now[i], l.x, l.scale));
            moved = true;
          }
          if (heat > 0.3 && t > drip) {
            drip = t + 0.22;
            snowfall.drip(cx + (Math.random() - 0.5) * (l.w / LINE_W) * box.width * 0.6, box.bottom - 6);
          }
        });
        if (!still && pointer.seen) ledges[li].warm(pointer.x - box.left, pointer.y - box.top, 60, dt);
      });
      if (moved) nameLive.version++;
      if (moved && t > reshape) {
        reshape = t + 0.18;
        ledges.forEach((l) => l.shape());
      }
    }, 15);
    return () => {
      stop();
      sized.disconnect();
      off.forEach((f) => f());
      nameLive.boxes = [null, null];
    };
  }, []);

  return (
    <div className={className} aria-hidden>
      {LINES.map((word, li) => (
        <div key={word} ref={(r) => { rows.current[li] = r; }} className="relative" style={{ aspectRatio: `${LINE_W} / ${LINE_H}` }}>
          <svg viewBox={`0 0 ${LINE_W} ${LINE_H}`} className="block h-full w-full overflow-visible" style={{ fill: `url(#lit-${li})` }}>
            <defs>
              <radialGradient ref={(g) => { lights.current[li] = g; }} id={`lit-${li}`} gradientUnits="userSpaceOnUse" cx={nameLive.light.x} cy={nameLive.light.y - li * 1100} r={nameLive.light.r}>
                {LIGHT.map(([at, mix]) => <stop key={at} offset={at} style={{ stopColor: mix }} />)}
              </radialGradient>
            </defs>
            {letters[li].map((l, i) => (
              <path key={i} d={letterPath(l.ch, 0.03, l.x, l.scale)} />
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
}
