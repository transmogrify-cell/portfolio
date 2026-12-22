"use client";
import { Eraser, Shuffle, Snowflake } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { seeded } from "@/lib/base";
import { drawFlake } from "@/sky/sprites";
import { useSky } from "@/sky/store";

const STEP = Math.PI / 3;
/** Folds any point into one half-wedge, so a line drawn anywhere is mirrored twelve times. */
const fold = (x: number, y: number) => {
  const r = Math.min(1, Math.hypot(x, y));
  const a = Math.atan2(x, y);
  const b = Math.abs(((((a + STEP / 2) % STEP) + STEP) % STEP) - STEP / 2);
  return [Number((Math.sin(b) * r).toFixed(3)), Number((Math.cos(b) * r).toFixed(3))];
};
const invent = (seed: number) => {
  const r = seeded(seed);
  const out: number[][] = [[0, 0, 0, 0.9 + r() * 0.1]];
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const y = 0.26 + ((i + r() * 0.6) / n) * 0.62;
    const l = (1 - y) * (0.5 + r() * 0.5) + 0.1;
    const up = 0.3 + r() * 0.35;
    out.push([0, y, ...fold(l * 0.86, y + l * up)]);
    if (r() > 0.5) out.push([...fold(l * 0.45, y + l * up * 0.52), ...fold(l * 0.45, y + l * up * 0.52 + 0.12)]);
  }
  if (r() > 0.35) out.push([...fold(0, 0.17 + r() * 0.1), ...fold(0.12, 0.13 + r() * 0.08)]);
  return out;
};
const FIRST = invent(12);

/** Draw one line, get twelve. The finished flake joins the snow over the whole site. */
export function FlakeMaker() {
  const cv = useRef<HTMLCanvasElement>(null);
  const now = useRef<number[] | null>(null);
  const own = useSky((s) => s.flake);
  const setFlake = useSky((s) => s.setFlake);
  // Until something is drawn here, the pad shows the flake saved on an earlier visit.
  const [mine, setMine] = useState<number[][] | null>(null);
  const strokes = mine ?? own ?? FIRST;
  const falling = own !== null && JSON.stringify(own) === JSON.stringify(strokes);

  const draw = useCallback((list: number[][]) => {
    const c = cv.current;
    if (!c) return;
    const size = c.clientWidth;
    const k = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(size * k)) c.width = c.height = Math.round(size * k);
    const g = c.getContext("2d")!;
    const R = (size / 2) * 0.86;
    g.setTransform(k, 0, 0, k, (size / 2) * k, (size / 2) * k);
    g.clearRect(-size, -size, size * 2, size * 2);
    g.strokeStyle = "rgba(255,255,255,.17)";
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      g.moveTo(0, 0);
      g.lineTo(Math.sin(i * STEP + STEP / 2) * R, -Math.cos(i * STEP + STEP / 2) * R);
    }
    g.stroke();
    g.lineCap = g.lineJoin = "round";
    g.shadowColor = "rgba(142,178,255,.95)";
    g.shadowBlur = 18 * k;
    g.strokeStyle = "#fff";
    g.lineWidth = Math.max(4, R * 0.045);
    drawFlake(g, list, R);
    g.shadowBlur = 0;
  }, []);
  useEffect(() => {
    draw(strokes);
    const o = new ResizeObserver(() => draw(strokes));
    o.observe(cv.current!);
    return () => o.disconnect();
  }, [strokes, draw]);

  const at = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect();
    const R = (r.width / 2) * 0.86;
    return fold((e.clientX - r.left - r.width / 2) / R, -(e.clientY - r.top - r.height / 2) / R);
  };
  const end = () => {
    const s = now.current;
    now.current = null;
    if (s && s.length >= 4) setMine([...strokes, s].slice(-14));
  };
  return (
    <div className="maker glass" data-quiet>
      <h3 className="head">Cut your own snowflake</h3>
      <p>Draw anywhere in the circle. Every line is copied to all six arms.</p>
      <canvas
        ref={cv}
        className="maker-pad"
        aria-label="Snowflake drawing area. Use Surprise me to make one without drawing."
        role="img"
        data-cursor="Draw"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); now.current = at(e); }}
        onPointerMove={(e) => {
          const s = now.current;
          if (!s) return;
          const p = at(e);
          if (Math.hypot(p[0] - s[s.length - 2], p[1] - s[s.length - 1]) < 0.022 || s.length > 90) return;
          s.push(...p);
          draw([...strokes, s]);
        }}
        onPointerUp={end}
        onPointerCancel={end}
      />
      <div className="maker-row">
        <button type="button" className="btn btn-main" onClick={() => setFlake(strokes)} disabled={!strokes.length || falling}><Snowflake size={20} strokeWidth={2.4} aria-hidden /> {falling ? "It's falling now" : "Let it snow"}</button>
        <button type="button" className="btn btn-glass" onClick={() => setMine(invent(Math.floor(Math.random() * 1e6)))}><Shuffle size={19} strokeWidth={2.4} aria-hidden /> Surprise me</button>
        <button type="button" className="btn btn-glass" onClick={() => { setMine([]); setFlake(null); }}><Eraser size={19} strokeWidth={2.4} aria-hidden /> Clear</button>
      </div>
    </div>
  );
}
