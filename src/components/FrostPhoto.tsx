"use client";
import { useEffect, useRef } from "react";
import { asset, clamp, seeded } from "@/lib/base";
import { onTick } from "@/lib/ticker";
import { meltOf, useSky } from "@/sky/store";
import { useLedge } from "@/hooks/use-ledge";

/** Frost ferns that grow in from the edges of the glass. */
function ferns(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const r = seeded(77);
  g.lineCap = "round";
  const grow = (x: number, y: number, a: number, len: number, wd: number, deep: number) => {
    let px = x;
    let py = y;
    const n = Math.ceil(len / 7);
    for (let i = 0; i < n; i++) {
      a += (r() - 0.5) * 0.16;
      const nx = px + Math.cos(a) * 7;
      const ny = py + Math.sin(a) * 7;
      g.globalAlpha = 0.5 * (1 - i / n) + 0.12;
      g.lineWidth = wd * (1 - (i / n) * 0.7);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(nx, ny);
      g.stroke();
      if (deep > 0 && i > 0 && i % 2 === 0) for (const s of [-1, 1]) grow(nx, ny, a + s * (0.75 + r() * 0.35), len * (0.34 - (i / n) * 0.2) * (0.7 + r() * 0.5), wd * 0.6, deep - 1);
      px = nx;
      py = ny;
    }
  };
  g.strokeStyle = "#fff";
  for (let i = 0; i < 26; i++) {
    const side = i % 4;
    const t = r();
    const x = side === 0 ? t * w : side === 1 ? w : side === 2 ? t * w : 0;
    const y = side === 0 ? 0 : side === 1 ? t * h : side === 2 ? h : t * h;
    grow(x, y, Math.atan2(h / 2 - y, w / 2 - x) + (r() - 0.5) * 1.1, h * (0.24 + r() * 0.3), 2.6, 2);
  }
  g.globalAlpha = 1;
  return c;
}

/** The photo behind frosted glass. It clears by itself, and faster if you wipe it. */
export function FrostPhoto({ src, alt }: { src: string; alt: string }) {
  const box = useLedge<HTMLDivElement>(13, 40);
  const view = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const cv = view.current!;
    const el = box.current!;
    const W = 420;
    let H = 520;
    const g = cv.getContext("2d")!;
    const mask = document.createElement("canvas");
    const m = mask.getContext("2d")!;
    const rim = document.createElement("canvas");
    const pane = document.createElement("canvas");
    let ok = false;
    let since = 0;
    let busy = 3;
    let cold = -1;
    const wipes: { x: number; y: number; r: number }[] = [];

    const setup = () => {
      const i = img.current!;
      if (!i.naturalWidth) return;
      H = Math.round((W * el.clientHeight) / el.clientWidth);
      for (const c of [cv, pane]) { c.width = W; c.height = H; }
      for (const c of [mask, rim]) { c.width = W / 2; c.height = Math.round(H / 2); }
      // A tiny copy stretched back up is a blur that works in every browser.
      const tiny = document.createElement("canvas");
      tiny.width = 26;
      tiny.height = Math.round((26 * H) / W);
      const k = Math.max(W / i.naturalWidth, H / i.naturalHeight);
      const dw = i.naturalWidth * k;
      const dh = i.naturalHeight * k;
      const s = 26 / W;
      tiny.getContext("2d")!.drawImage(i, ((W - dw) / 2) * s, ((H - dh) * 0.4) * s, dw * s, dh * s);
      const p = pane.getContext("2d")!;
      p.imageSmoothingQuality = "high";
      p.drawImage(tiny, 0, 0, W, H);
      cold = 1 - clamp(meltOf(useSky.getState()) * 1.2);
      p.fillStyle = `rgba(226,238,255,${0.34 + cold * 0.22})`;
      p.fillRect(0, 0, W, H);
      if (cold > 0.15) { p.globalAlpha = cold; p.drawImage(ferns(W, H), 0, 0); p.globalAlpha = 1; }
      const e = rim.getContext("2d")!;
      e.clearRect(0, 0, rim.width, rim.height);
      const v = e.createRadialGradient(0, 0, 0.62, 0, 0, 1.16);
      v.addColorStop(0, "rgba(255,255,255,0)");
      v.addColorStop(0.55, "rgba(255,255,255,.5)");
      v.addColorStop(1, "rgba(255,255,255,1)");
      e.save();
      e.translate(rim.width / 2, rim.height / 2);
      e.scale(rim.width / 2, rim.height / 2);
      e.fillStyle = v;
      e.fillRect(-1, -1, 2, 2);
      e.restore();
      if (!ok) { m.fillStyle = "#fff"; m.fillRect(0, 0, mask.width, mask.height); }
      ok = true;
      busy = 3;
    };
    const i = img.current!;
    if (i.complete) setup();
    else i.addEventListener("load", setup, { once: true });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      wipes.push({ x: ((e.clientX - r.left) / r.width) * mask.width, y: ((e.clientY - r.top) / r.height) * mask.height, r: 27 });
      busy = 6;
    };
    el.addEventListener("pointermove", move, { passive: true });
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) busy = Math.max(busy, 9); }, { threshold: 0.35 });
    io.observe(el);
    const off = useSky.subscribe((a, b) => { if (a.month !== b.month || a.live !== b.live) setup(); });
    const stop = onTick((_, dt) => {
      if (!ok || !seen) return;
      since += dt;
      if (busy <= 0) return;
      busy -= dt;
      const still = !useSky.getState().motion;
      m.globalCompositeOperation = "destination-out";
      const rub = (x: number, y: number, r: number, a: number) => {
        const q = m.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, `rgba(0,0,0,${a})`);
        q.addColorStop(0.6, `rgba(0,0,0,${a * 0.8})`);
        q.addColorStop(1, "rgba(0,0,0,0)");
        m.fillStyle = q;
        m.beginPath();
        m.arc(x, y, r, 0, 7);
        m.fill();
      };
      if (still) rub(mask.width / 2, mask.height * 0.45, mask.height * 0.75, 1);
      else if (since > 0.5 && since < 4) rub(mask.width * 0.5, mask.height * 0.42, mask.height * (0.12 + clamp((since - 0.5) / 2.6) * 0.5), 0.07);
      for (const w of wipes.splice(0)) rub(w.x, w.y, w.r, 0.9);
      m.globalCompositeOperation = "source-over";
      if (!still && since > 3) { m.globalAlpha = Math.min(1, dt * 0.55); m.drawImage(rim, 0, 0); m.globalAlpha = 1; }
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, W, H);
      g.drawImage(pane, 0, 0);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(mask, 0, 0, W, H);
    }, 30);
    return () => {
      stop();
      off();
      io.disconnect();
      el.removeEventListener("pointermove", move);
    };
  }, [box]);
  return (
    <div ref={box} className="frost" data-cursor="Wipe">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={img} src={asset(src)} alt={alt} width={800} height={800} loading="lazy" decoding="async" />
        <canvas ref={view} aria-hidden />
      </div>
    </div>
  );
}
