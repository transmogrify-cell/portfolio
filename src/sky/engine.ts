import { clamp, seeded } from "@/lib/base";
import { onTick, pointer, quality } from "@/lib/ticker";
import type { Fall } from "./months";
import type { Weather } from "./store";
import { ownFlake, sprites, type Sprite } from "./sprites";

type Settle = "heap" | "piece" | "splash" | "lamp" | "none";
type Rule = {
  set: () => Sprite[];
  /** Simpler shapes for the distant layer. */
  farSet?: () => Sprite[];
  /** Particles per million css px, in front of and behind the page. */
  near: number;
  far: number;
  speed: [number, number];
  scale: [number, number];
  sway: number;
  rate: number;
  spin: number;
  flip: boolean;
  wind: number;
  settle: Settle;
  up?: boolean;
  align?: boolean;
};

const RULES: Record<Fall, Rule> = {
  snow: { set: () => [...sprites.grain(), ...sprites.grain(), ...sprites.crystal().slice(0, 4), ...sprites.crystal().slice(0, 3)], farSet: sprites.grain, near: 60, far: 95, speed: [32, 76], scale: [0.7, 1.1], sway: 17, rate: 0.7, spin: 0.7, flip: false, wind: 95, settle: "heap" },
  frost: { set: sprites.glitter, farSet: () => sprites.glitter().slice(0, 2), near: 74, far: 80, speed: [12, 34], scale: [0.8, 1.25], sway: 22, rate: 0.5, spin: 1, flip: false, wind: 70, settle: "heap" },
  mustard: { set: sprites.mustard, near: 38, far: 34, speed: [42, 88], scale: [0.75, 1.15], sway: 38, rate: 1.2, spin: 2.2, flip: true, wind: 120, settle: "piece" },
  gulal: { set: sprites.gulal, near: 26, far: 22, speed: [16, 42], scale: [0.6, 1.7], sway: 26, rate: 0.4, spin: 0.3, flip: false, wind: 80, settle: "heap" },
  fluff: { set: sprites.fluff, near: 26, far: 30, speed: [9, 26], scale: [0.7, 1.25], sway: 44, rate: 0.5, spin: 0.5, flip: false, wind: 120, settle: "piece" },
  amaltas: { set: sprites.amaltas, near: 36, far: 32, speed: [44, 92], scale: [0.7, 1.1], sway: 42, rate: 1.1, spin: 2, flip: true, wind: 120, settle: "piece" },
  dust: { set: sprites.dust, near: 60, far: 70, speed: [4, 22], scale: [0.7, 1.2], sway: 12, rate: 1.6, spin: 0.2, flip: false, wind: 420, settle: "none" },
  rain: { set: sprites.rain, near: 120, far: 110, speed: [780, 1080], scale: [0.75, 1.1], sway: 0, rate: 0, spin: 0, flip: false, wind: 190, settle: "splash", align: true },
  kites: { set: sprites.rain, near: 48, far: 40, speed: [620, 820], scale: [0.6, 0.85], sway: 0, rate: 0, spin: 0, flip: false, wind: 150, settle: "splash", align: true },
  harsingar: { set: sprites.harsingar, near: 32, far: 26, speed: [40, 78], scale: [0.75, 1.15], sway: 22, rate: 0.9, spin: 3.4, flip: false, wind: 90, settle: "piece" },
  marigold: { set: sprites.marigold, near: 42, far: 36, speed: [46, 96], scale: [0.75, 1.15], sway: 40, rate: 1.2, spin: 2.4, flip: true, wind: 120, settle: "piece" },
  lamps: { set: sprites.ember, near: 34, far: 44, speed: [16, 46], scale: [0.6, 1.2], sway: 20, rate: 0.8, spin: 0, flip: false, wind: 60, settle: "lamp", up: true },
};

type P = {
  x: number; y: number; vx: number; vy: number;
  s: number; spr: Sprite; rot: number; vr: number; ph: number; k: number;
  rule: Rule; speed: number; depth: number; near: boolean; a: number; q: number; gone: boolean;
  land: boolean;
};
type Bit = { x: number; y: number; vx: number; vy: number; spr: Sprite | null; s: number; rot: number; vr: number; life: number; max: number };
type Piece = { x: number; rot: number; s: number; sy: number; spr: Sprite };

const STEP = 3;
const PAD = 30;
const SIDE = 8;

/** A surface things settle on: the top edge of an element, or the shapes of letters. */
export class Ledge {
  readonly canvas = document.createElement("canvas");
  private g = this.canvas.getContext("2d")!;
  w = 0;
  h = 0;
  n = 0;
  heap: Float32Array = new Float32Array(0);
  base: Float32Array = new Float32Array(0);
  tint: Uint8Array = new Uint8Array(0);
  pieces: Piece[] = [];
  left = 0;
  top = 0;
  prevTop = 0;
  shown = false;
  dirty = true;
  private dpr = 1;
  private depth = 16;

  constructor(
    readonly el: HTMLElement,
    readonly opt: { max: number; profile?: (w: number, h: number, step: number) => Float32Array; deep?: boolean; quiet?: boolean },
  ) {
    const s = this.canvas.style;
    s.position = "absolute";
    s.pointerEvents = "none";
    s.zIndex = "3";
    s.left = `${-SIDE}px`;
    s.top = `${-PAD}px`;
    this.canvas.setAttribute("aria-hidden", "true");
    el.appendChild(this.canvas);
    this.measure();
  }

  measure() {
    const w = this.el.offsetWidth;
    const h = this.el.offsetHeight;
    if (!w || (w === this.w && h === this.h)) return;
    this.w = w;
    this.h = h;
    this.n = Math.max(2, Math.ceil(w / STEP) + 1);
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.depth = this.opt.deep ? h + 4 : 16;
    this.canvas.width = Math.ceil((w + SIDE * 2) * this.dpr);
    this.canvas.height = Math.ceil((PAD + this.depth) * this.dpr);
    this.canvas.style.width = `${w + SIDE * 2}px`;
    this.canvas.style.height = `${PAD + this.depth}px`;
    this.heap = new Float32Array(this.n);
    this.tint = new Uint8Array(this.n * 3).fill(255);
    this.shape();
    this.pieces = [];
  }

  /** Works out where the surface is, column by column. NaN means nothing can rest there. */
  shape() {
    if (this.opt.profile) {
      this.base = this.opt.profile(this.w, this.h, STEP);
    } else {
      const r = Math.min(parseFloat(getComputedStyle(this.el).borderTopLeftRadius) || 0, this.w / 2, this.h / 2);
      this.base = Float32Array.from({ length: this.n }, (_, i) => {
        const x = Math.min(i * STEP, this.w);
        const e = Math.min(x, this.w - x);
        const y = e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : 0;
        return y > 9 ? NaN : y;
      });
    }
    for (let i = 0; i < this.n; i++) {
      const a = this.base[i - 1] ?? this.base[i];
      const b = this.base[i + 1] ?? this.base[i];
      if (Number.isNaN(this.base[i]) || Math.abs(b - a) > STEP * 2.6) this.heap[i] = 0;
    }
    this.dirty = true;
  }

  private ok(i: number) {
    const b = this.base[i];
    if (!(b >= -99)) return false;
    const l = this.base[i - 1];
    const r = this.base[i + 1];
    return !(Math.abs((r ?? b) - (l ?? b)) > STEP * 2.6);
  }

  surface(x: number) {
    const i = Math.round(x / STEP);
    return i < 0 || i >= this.n ? NaN : this.base[i] - this.heap[i];
  }

  /** Fresh start for a new month, as if it had been falling for a while. */
  seed(settle: Settle, set: Sprite[], tints: number[][] | null, rnd: () => number) {
    this.heap.fill(0);
    this.pieces = [];
    const o = rnd() * 50;
    if (settle === "heap") {
      for (let i = 0; i < this.n; i++) {
        if (!this.ok(i)) continue;
        const u = i * 0.09 + o;
        const v = 0.5 + 0.26 * Math.sin(u) + 0.18 * Math.sin(u * 2.3 + 1) + 0.1 * Math.sin(u * 5.1 + 2);
        this.heap[i] = this.opt.max * clamp(v * 0.72, 0.12, 1);
        if (tints) {
          const c = tints[Math.floor(clamp(0.5 + 0.5 * Math.sin(u * 0.6 + o), 0, 0.999) * tints.length)];
          this.tint.set(c, i * 3);
        } else this.tint.fill(255, i * 3, i * 3 + 3);
      }
      for (let k = 0; k < 3; k++) this.relax(0, this.n - 1);
    } else if (settle === "piece") {
      const count = Math.round((this.w / 34) * (0.4 + rnd() * 0.3) * clamp(this.opt.max / 8, 0.4, 1.2));
      for (let i = 0; i < count; i++) this.place(rnd() * this.w, set[Math.floor(rnd() * set.length)], 0.55 + rnd() * 0.35, rnd() * 6.3);
    } else if (settle === "lamp" && this.w > 130 && !this.opt.deep) {
      const c = Math.min(9, Math.max(2, Math.round(this.w / 130)));
      for (let i = 0; i < c; i++) this.place(((i + 0.5) / c) * this.w, sprites.lamp()[0], 0.8, 0, 1);
    }
    this.dirty = true;
  }

  private place(x: number, spr: Sprite, s: number, rot: number, sy = 0.62) {
    const i = clamp(Math.round(x / STEP), 0, this.n - 1);
    if (this.ok(i)) this.pieces.push({ x, spr, s, rot, sy });
  }

  /** Something lands. Returns the piece it pushed off, if the ledge was full. */
  land(x: number, p: { spr: Sprite; s: number; rot: number }, settle: Settle, tint: number[] | null): Piece | null {
    const c = clamp(Math.round(x / STEP), 0, this.n - 1);
    this.dirty = true;
    if (settle === "heap") {
      const amount = 0.55 + p.s * p.spr.s * 0.07;
      for (let j = -4; j <= 4; j++) {
        const i = c + j;
        if (i < 0 || i >= this.n || !this.ok(i)) continue;
        const room = 1 - this.heap[i] / this.opt.max;
        this.heap[i] += amount * Math.exp(-(j * j) / 7) * clamp(room, 0, 1);
        if (tint) for (let q = 0; q < 3; q++) this.tint[i * 3 + q] = this.tint[i * 3 + q] * 0.45 + tint[q] * 0.55;
      }
      this.relax(c - 6, c + 6);
      return null;
    }
    if (settle === "piece") {
      this.place(x, p.spr, p.s * 0.85, p.rot);
      if (this.pieces.length > (this.w / 26) * clamp(this.opt.max / 8, 0.4, 1.3) + 2) return this.pieces.shift() ?? null;
    }
    return null;
  }

  private relax(a: number, b: number) {
    const h = this.heap;
    for (let i = Math.max(1, a); i <= Math.min(this.n - 2, b); i++) {
      if (!this.ok(i)) {
        h[i] = 0;
        continue;
      }
      const l = this.ok(i - 1) ? h[i - 1] : 0;
      const r = this.ok(i + 1) ? h[i + 1] : 0;
      h[i] += ((l + r) / 2 - h[i]) * 0.34;
    }
    h[0] *= 0.6;
    h[this.n - 1] *= 0.6;
  }

  /** Wipes a stretch clean. Reports how much came off, so it can be thrown in the air. */
  brush(x: number, y: number, radius: number): { x: number; y: number; m: number }[] {
    const off: { x: number; y: number; m: number }[] = [];
    const a = Math.floor((x - radius) / STEP);
    const b = Math.ceil((x + radius) / STEP);
    for (let i = Math.max(0, a); i <= Math.min(this.n - 1, b); i++) {
      if (this.heap[i] < 0.6 || Math.abs(this.base[i] - y) > 26) continue;
      const take = this.heap[i] * 0.55;
      this.heap[i] -= take;
      this.dirty = true;
      if (i % 3 === 0) off.push({ x: i * STEP, y: this.base[i] - this.heap[i], m: take });
    }
    return off;
  }
  /** A warm cursor melts what is resting nearby. */
  warm(x: number, y: number, radius: number, dt: number) {
    if (y < -40 || y > this.h + 20) return;
    const c = x / STEP;
    const r = radius / STEP;
    for (let i = Math.max(0, Math.floor(c - r)); i <= Math.min(this.n - 1, Math.ceil(c + r)); i++) {
      if (this.heap[i] < 0.1) continue;
      this.heap[i] *= 1 - (1 - Math.abs(i - c) / r) * dt * 2.2;
      this.dirty = true;
    }
  }
  pluck(x: number, radius: number): Piece[] {
    const hit = this.pieces.filter((p) => Math.abs(p.x - x) < radius && p.sy < 1);
    if (hit.length) {
      this.pieces = this.pieces.filter((p) => !hit.includes(p));
      this.dirty = true;
    }
    return hit;
  }

  /** Everything melts or blows away before the next month begins. */
  fade(k: number) {
    let any = false;
    for (let i = 0; i < this.n; i++)
      if (this.heap[i] > 0.05) {
        this.heap[i] *= k;
        any = true;
      }
    if (any) this.dirty = true;
  }

  draw(t: number) {
    const { g, dpr } = this;
    g.setTransform(dpr, 0, 0, dpr, SIDE * dpr, PAD * dpr);
    g.clearRect(-SIDE, -PAD, this.w + SIDE * 2, PAD + this.depth);
    const h = this.heap;
    const b = this.base;
    let i = 0;
    g.shadowColor = "rgba(150,182,255,.5)";
    g.shadowBlur = 7 * dpr;
    g.shadowOffsetY = 0;
    while (i < this.n) {
      while (i < this.n && !(h[i] > 0.4)) i++;
      const a = i;
      while (i < this.n && h[i] > 0.4 && (i === a || Math.abs(b[i] - b[i - 1]) < 8)) i++;
      if (i - a < 2) continue;
      const tl = this.tint;
      const mid = Math.floor((a + i) / 2);
      const white = tl[mid * 3] > 250 && tl[mid * 3 + 1] > 250 && tl[mid * 3 + 2] > 250;
      if (white) g.fillStyle = "#fff";
      else {
        const m = g.createLinearGradient(a * STEP, 0, (i - 1) * STEP, 0);
        for (let q = 0; q <= 8; q++) {
          const c = Math.round(a + ((i - 1 - a) * q) / 8) * 3;
          m.addColorStop(q / 8, `rgb(${tl[c]},${tl[c + 1]},${tl[c + 2]})`);
        }
        g.fillStyle = m;
      }
      g.beginPath();
      g.moveTo(a * STEP - 1.5, b[a] + 1);
      let px = a * STEP - 1;
      let py = b[a] - h[a] * 0.5;
      for (let k = a; k < i; k++) {
        const x = k * STEP;
        const y = b[k] - h[k];
        g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x;
        py = y;
      }
      g.quadraticCurveTo(px, py, (i - 1) * STEP + 1.5, b[i - 1] + 1);
      for (let k = i - 1; k >= a; k--) g.lineTo(k * STEP, b[k] + 1.4);
      g.closePath();
      g.fill();
      if (white) {
        g.save();
        g.shadowColor = "transparent";
        g.clip();
        g.strokeStyle = "rgba(96,124,236,.42)";
        g.lineWidth = 4;
        g.beginPath();
        for (let k = a; k < i; k++) g.lineTo(k * STEP, b[k] + 1.6);
        g.stroke();
        g.restore();
      }
    }
    g.shadowColor = "transparent";
    for (const p of this.pieces) {
      const c = clamp(Math.round(p.x / STEP), 0, this.n - 1);
      if (Number.isNaN(b[c])) continue;
      const lampish = p.sy === 1;
      const size = p.spr.s * p.s;
      g.save();
      g.translate(p.x, b[c] - (lampish ? size * 0.16 : 2.2));
      if (lampish) g.globalAlpha = 0.9 + 0.1 * Math.sin(t * 9 + p.x);
      g.scale(1, p.sy);
      g.rotate(p.rot);
      g.drawImage(p.spr.c, -size / 2, -size / 2, size, size);
      g.restore();
    }
    this.dirty = false;
  }
}

const GULAL = [[255, 74, 150], [70, 205, 255], [255, 190, 60], [140, 226, 80], [165, 105, 255]];
const rnd = seeded(20261223);
const range = (a: number, b: number) => a + (b - a) * rnd();

class Snowfall {
  private front: HTMLCanvasElement | null = null;
  private back: HTMLCanvasElement | null = null;
  private fg: CanvasRenderingContext2D | null = null;
  private bg: CanvasRenderingContext2D | null = null;
  private stop: (() => void) | null = null;
  private W = 0;
  private H = 0;
  private dF = 1;
  private dB = 1;
  private ps: P[] = [];
  private bits: Bit[] = [];
  private kites: { spr: Sprite; x: number; y: number; ph: number; s: number }[] = [];
  private plan: { rule: Rule; amount: number }[] = [{ rule: RULES.snow, amount: 1 }];
  private fall: Fall = "snow";
  private own: Sprite[] = [];
  private wind = 0.12;
  private lastScroll = 0;
  /** Text areas where falling things turn faint, so words stay easy to read. */
  private quiet: DOMRect[] = [];
  private still = false;
  private melt = 0;
  private frame = 0;
  readonly ledges = new Set<Ledge>();
  private io: IntersectionObserver | null = null;
  private ro: ResizeObserver | null = null;

  mount(front: HTMLCanvasElement, back: HTMLCanvasElement) {
    this.front = front;
    this.back = back;
    this.fg = front.getContext("2d");
    this.bg = back.getContext("2d");
    this.io = new IntersectionObserver((es) => {
      for (const e of es) for (const l of this.ledges) if (l.el === e.target) l.shown = e.isIntersecting;
    }, { rootMargin: "60px" });
    this.ro = new ResizeObserver((es) => {
      for (const e of es) for (const l of this.ledges) if (l.el === e.target) {
        const was = l.w;
        l.measure();
        if (l.w !== was) this.fill(l);
      }
    });
    this.size();
    addEventListener("resize", this.size);
    this.lastScroll = scrollY;
    this.stop = onTick(this.tick, 20);
    for (const l of this.ledges) this.watch(l);
  }
  unmount() {
    this.stop?.();
    removeEventListener("resize", this.size);
    this.io?.disconnect();
    this.ro?.disconnect();
    this.front = this.back = null;
  }

  private size = () => {
    if (!this.front || !this.back) return;
    this.W = innerWidth;
    this.H = innerHeight;
    this.dF = Math.min(devicePixelRatio || 1, 2) * (quality.level > 0.7 ? 1 : 0.7);
    this.dB = Math.min(devicePixelRatio || 1, 1.25);
    for (const [c, d] of [[this.front, this.dF], [this.back, this.dB]] as const) {
      c.width = Math.ceil(this.W * d);
      c.height = Math.ceil(this.H * d);
    }
    this.stock();
  };

  private stock() {
    const mpx = (this.W * this.H) / 1e6;
    const q = quality.level;
    const dense = this.W < 700 ? 1.35 : 1;
    const sum = (n: boolean) => this.weigh(n).reduce((a, b) => a + b, 0);
    const near = Math.round(clamp(sum(true) * mpx * dense * q, 14, 280));
    const far = Math.round(clamp(sum(false) * mpx * dense * q, 10, 280));
    this.ps = this.ps.filter((p) => !p.gone);
    const have = { n: this.ps.filter((p) => p.near).length, f: this.ps.filter((p) => !p.near).length };
    for (let i = have.n; i < near; i++) this.ps.push(this.spawn(true, true));
    for (let i = have.f; i < far; i++) this.ps.push(this.spawn(false, true));
    let extraN = have.n - near;
    let extraF = have.f - far;
    for (const p of this.ps) {
      if (p.near && extraN > 0) { p.gone = true; extraN--; }
      if (!p.near && extraF > 0) { p.gone = true; extraF--; }
    }
  }

  private weigh(near: boolean) {
    return this.plan.map((p) => p.amount * (near ? p.rule.near : p.rule.far));
  }

  private spawn(near: boolean, anywhere: boolean, reuse?: P): P {
    let rule = this.plan[0].rule;
    // Rain leaves the screen thirty times sooner than snow. Each drop comes back as what it was, or the snow would take over.
    if (reuse && !reuse.gone && this.plan.some((p) => p.rule === reuse.rule)) rule = reuse.rule;
    else {
      const w = this.weigh(near);
      let pick = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < w.length; i++) {
        if (pick < w[i]) { rule = this.plan[i].rule; break; }
        pick -= w[i];
      }
    }
    const set = near && this.own.length && rnd() < 0.42 && rule.settle !== "splash" ? this.own   : near ? rule.set() : (rule.farSet ?? rule.set)();
    const depth = near ? 0.65 + rnd() * 0.5 : 0.28 + rnd() * 0.3;
    const p = reuse ?? ({} as P);
    p.rule = rule;
    p.near = near;
    p.depth = depth;
    p.spr = set[Math.floor(rnd() * set.length)];
    p.s = range(rule.scale[0], rule.scale[1]) * (near ? 0.75 + depth * 0.35 : 0.62);
    p.speed = range(rule.speed[0], rule.speed[1]) * (near ? 0.8 + depth * 0.3 : 0.62);
    p.x = range(-80, this.W + 80);
    p.y = anywhere ? range(-30, this.H) : rule.up ? this.H + 24 : -24 - rnd() * 60;
    p.vx = 0;
    p.vy = rule.up ? -p.speed : p.speed;
    p.rot = rnd() * 6.3;
    p.vr = range(-1, 1) * rule.spin;
    p.ph = rnd() * 6.3;
    p.k = range(0.7, 1.4);
    p.a = anywhere ? 0 : 1;
    p.q = 1;
    p.gone = false;
    p.land = near && rnd() < 0.85;
    return p;
  }

  /** Called whenever the month, weather, wind or own flake changes. */
  set(o: { fall: Fall; weather: Weather; wind: number; flake: number[][] | null }) {
    const fall: Fall = o.weather === "snow" ? "snow" : o.fall;
    const wet = (o.weather === "rain" || o.weather === "storm") && fall !== "rain" && fall !== "kites";
    this.wind = o.wind;
    this.own = o.flake ? [ownFlake(o.flake, 11), ownFlake(o.flake, 14), ownFlake(o.flake, 9)] : [];
    const heavy = o.weather === "storm" ? 1.45 : 1;
    const next = wet ? [{ rule: RULES[fall], amount: 0.4 }, { rule: RULES.rain, amount: heavy }] : [{ rule: RULES[fall], amount: RULES[fall] === RULES.rain ? heavy : 1 }];
    const same = next.length === this.plan.length && next.every((n, i) => n.rule === this.plan[i].rule && n.amount === this.plan[i].amount);
    const changed = fall !== this.fall;
    this.plan = next;
    this.fall = fall;
    if (!same || o.flake) for (const p of this.ps) p.gone = true;
    if (changed) this.melt = 0.7;
    this.kites = fall === "kites" ? sprites.kite().map((spr, i) => ({ spr, x: [0.14, 0.36, 0.68, 0.88][i], y: [0.24, 0.12, 0.2, 0.42][i], ph: i * 1.7, s: [1, 0.72, 0.86, 0.6][i] })) : [];
    if (this.front) this.stock();
    if (this.still) for (const l of this.ledges) this.fill(l);
  }

  motion(on: boolean) {
    this.still = !on;
    if (!on) {
      this.melt = 0;
      for (const l of this.ledges) this.fill(l);
    }
  }

  private get settle() {
    return this.plan[0].rule.settle;
  }
  private fill(l: Ledge) {
    if (!l.w) return;
    l.seed(this.settle, this.plan[0].rule.set(), this.fall === "gulal" ? GULAL : null, rnd);
    l.draw(0);
  }
  private watch(l: Ledge) {
    this.io?.observe(l.el);
    this.ro?.observe(l.el);
    this.fill(l);
  }
  add(l: Ledge) {
    this.ledges.add(l);
    if (this.front) this.watch(l);
    return () => {
      this.ledges.delete(l);
      this.io?.unobserve(l.el);
      this.ro?.unobserve(l.el);
      l.canvas.remove();
    };
  }

  /** A puff of whatever is falling this month, for clicks and little celebrations. */
  burst(x: number, y: number, n = 18, power = 260) {
    if (this.still) return;
    const rule = this.plan[0].rule;
    const set = this.own.length ? this.own : rule.settle === "splash" ? sprites.grain() : rule.set();
    for (let i = 0; i < n && this.bits.length < 260; i++) {
      const a = rnd() * 6.3;
      const v = power * (0.35 + rnd() * 0.75);
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.45, spr: set[Math.floor(rnd() * set.length)], s: 0.55 + rnd() * 0.5, rot: rnd() * 6, vr: range(-5, 5), life: 0, max: 1.1 + rnd() * 0.9 });
    }
  }

  private tick = (t: number, dt: number) => {
    const { fg, bg, W, H } = this;
    if (!fg || !bg) return;
    const f = ++this.frame;
    const jump = scrollY - this.lastScroll;
    // A jump to another section is not a scroll: flakes should not be swept along with it.
    const dy = Math.abs(jump) > H * 0.6 ? 0 : jump;
    this.lastScroll = scrollY;
    if (f % 12 === 1)
      this.quiet = [...document.querySelectorAll("[data-quiet]")].map((q) => q.getBoundingClientRect()).filter((q) => q.bottom > 0 && q.top < H && q.width > 0);

    if (this.melt > 0) {
      this.melt -= dt;
      const k = Math.exp(-7 * dt);
      for (const l of this.ledges) {
        l.fade(k);
        if (l.shown && l.dirty && f % 2 === 0) l.draw(t);
      }
      if (this.melt <= 0) for (const l of this.ledges) this.fill(l);
    }

    fg.setTransform(this.dF, 0, 0, this.dF, 0, 0);
    bg.setTransform(this.dB, 0, 0, this.dB, 0, 0);
    fg.clearRect(0, 0, W, H);
    bg.clearRect(0, 0, W, H);
    if (this.still) return;

    const open: Ledge[] = [];
    for (const l of this.ledges) {
      if (!l.shown) continue;
      const r = l.el.getBoundingClientRect();
      l.prevTop = l.top || r.top;
      l.top = r.top;
      l.left = r.left;
      if (r.bottom > -20 && r.top < H + 20) open.push(l);
    }

    const gust = 1 + 0.36 * Math.sin(t * 0.42) + 0.22 * Math.sin(t * 1.7 + 1.3);
    const sp = Math.hypot(pointer.vx, pointer.vy);
    const swipe = pointer.seen && performance.now() - pointer.at < 60;
    const R = 120;

    for (const p of this.ps) {
      const { rule } = p;
      const push = this.wind * rule.wind * gust * (0.6 + p.depth * 0.5);
      const e = 1 - Math.exp(-2.4 * dt);
      p.vx += (push + Math.sin(t * rule.rate * p.k * 2 + p.ph) * rule.sway - p.vx) * e;
      const down = rule.up ? -p.speed : p.speed * (1 + 0.2 * Math.sin(t * p.k + p.ph));
      p.vy += (down - p.vy) * e;
      if (p.near && swipe && sp > 40 && !rule.align) {
        const ax = p.x - pointer.x;
        const ay = p.y - pointer.y;
        const d = Math.hypot(ax, ay);
        if (d < R) {
          const k = (1 - d / R) ** 2;
          p.vx += (clamp(pointer.vx, -1400, 1400) * 0.16 + (ax / (d + 8)) * 60) * k;
          p.vy += (clamp(pointer.vy, -1400, 1400) * 0.16 + (ay / (d + 8)) * 60) * k;
        }
      }
      const py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt - dy * (p.near ? 0.2 + p.depth * 0.5 : p.depth * 0.45);
      p.rot += p.vr * dt;
      p.a = p.gone ? p.a - dt * 2.4 : Math.min(1, p.a + dt * 1.6);
      if (p.gone && p.a <= 0) {
        this.spawn(p.near, true, p);
        continue;
      }
      if (p.x < -90) p.x += W + 170;
      else if (p.x > W + 90) p.x -= W + 170;
      if (p.y > H + 34) {
        if (rule.settle === "splash" && p.near && rnd() < 0.3) this.splash(p.x, H - 2);
        if (rule.up) p.y = H + 30;
        else this.spawn(p.near, false, p);
        continue;
      }
      if (p.y < -110) {
        if (rule.up || dy > 0) {
          this.spawn(p.near, false, p);
          if (dy > 0 && !rule.up) p.y = H + range(0, 24);
        }
        continue;
      }

      if (p.land && !p.gone && rule.settle !== "none" && rule.settle !== "lamp") {
        for (const l of open) {
          const lx = p.x - l.left;
          if (lx < 0 || lx > l.w) continue;
          const s = l.surface(lx);
          if (Number.isNaN(s)) continue;
          const now = p.y - l.top - s;
          const was = py - l.prevTop - s;
          if (was < 0 && now >= 0 && now < 60) {
            if (rule.settle === "splash") {
              this.splash(p.x, l.top + s);
            } else {
              const gi = this.fall === "gulal" ? sprites.gulal().indexOf(p.spr) : -1;
              const off = l.land(lx, p, rule.settle, gi >= 0 ? GULAL[gi] : null);
              if (off) this.bits.push({ x: l.left + off.x, y: l.top, vx: range(-20, 20), vy: 20, spr: off.spr, s: off.s, rot: off.rot, vr: range(-3, 3), life: 0, max: 4 });
            }
            this.spawn(true, false, p);
            break;
          }
        }
      }

      const g = p.near ? fg : bg;
      const d = p.near ? this.dF : this.dB;
      const size = p.spr.s * p.s;
      if (p.near) {
        const hush = this.quiet.some((q) => p.x > q.left - 12 && p.x < q.right + 12 && p.y > q.top - 8 && p.y < q.bottom + 8);
        p.q += ((hush ? 0.16 : 1) - p.q) * Math.min(1, dt * 6);
      }
      const a = p.a * p.q * (p.near ? 1 : 0.85) * (rule.up ? 0.65 + 0.35 * Math.sin(t * 3 * p.k + p.ph) : 1);
      if (a <= 0.02) continue;
      g.globalAlpha = Math.min(1, a);
      const rot = rule.align ? -Math.atan2(p.vx, p.vy) : this.fall === "dust" && !p.rule.flip ? Math.atan2(p.vy, p.vx) : p.rot;
      const cos = Math.cos(rot) * d;
      const sin = Math.sin(rot) * d;
      const fx = rule.flip ? Math.cos(t * 2.4 * p.k + p.ph) * 0.85 + 0.15 : 1;
      g.setTransform(cos * fx, sin * fx, -sin, cos, p.x * d, p.y * d);
      g.drawImage(p.spr.c, -size / 2, -size / 2, size, size);
    }

    if (swipe && sp > 90) {
      for (const l of open) {
        const x = pointer.x - l.left;
        const y = pointer.y - l.top;
        if (x < -20 || x > l.w + 20 || y < -26 || y > l.h + 8) continue;
        for (const o of l.brush(x, y, 22)) {
          if (this.bits.length > 240) break;
          const set = this.fall === "gulal" ? sprites.gulal() : sprites.grain();
          this.bits.push({ x: l.left + o.x, y: l.top + o.y, vx: clamp(pointer.vx, -900, 900) * range(0.12, 0.4), vy: clamp(pointer.vy, -500, 500) * 0.2 - range(40, 170), spr: set[Math.floor(rnd() * set.length)], s: 0.35 + o.m * 0.1, rot: 0, vr: 0, life: 0, max: 1.4 });
        }
        if (Math.abs(y) < 26)
          for (const q of l.pluck(x, 22))
            this.bits.push({ x: l.left + q.x, y: l.top, vx: clamp(pointer.vx, -900, 900) * range(0.15, 0.4), vy: -range(60, 220), spr: q.spr, s: q.s, rot: q.rot, vr: range(-7, 7), life: 0, max: 3 });
      }
    }

    fg.setTransform(this.dF, 0, 0, this.dF, 0, 0);
    this.bits = this.bits.filter((b) => {
      b.life += dt;
      if (b.life > b.max || b.y > H + 30) return false;
      b.vy += (b.spr ? 420 : 900) * dt;
      b.vx *= Math.exp(-1.3 * dt);
      if (b.spr) b.vy *= Math.exp(-1.6 * dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt - dy;
      b.rot += b.vr * dt;
      const a = clamp((b.max - b.life) * 2.2);
      fg.globalAlpha = a;
      if (b.spr) {
        const s = b.spr.s * b.s;
        const c = Math.cos(b.rot) * this.dF;
        const n = Math.sin(b.rot) * this.dF;
        fg.setTransform(c, n, -n, c, b.x * this.dF, b.y * this.dF);
        fg.drawImage(b.spr.c, -s / 2, -s / 2, s, s);
      } else {
        fg.setTransform(this.dF, 0, 0, this.dF, 0, 0);
        fg.fillStyle = "rgba(255,255,255,.95)";
        fg.beginPath();
        fg.arc(b.x, b.y, b.s, 0, 7);
        fg.fill();
      }
      return true;
    });

    if (this.kites.length) {
      bg.globalAlpha = 1;
      for (const k of this.kites) {
        const x = k.x * W + Math.sin(t * 0.5 + k.ph) * 46 + this.wind * 30;
        const y = k.y * H + Math.cos(t * 0.7 + k.ph) * 26 - Math.min(scrollY * 0.12, H);
        const r = Math.sin(t * 0.9 + k.ph) * 0.24 + this.wind * 0.4;
        bg.setTransform(this.dB, 0, 0, this.dB, 0, 0);
        bg.strokeStyle = "rgba(255,255,255,.7)";
        bg.lineWidth = 0.8;
        bg.beginPath();
        bg.moveTo(x, y);
        bg.quadraticCurveTo(x - 60, y + H * 0.4, k.x * W + 40, H + 60);
        bg.stroke();
        const s = k.spr.s * k.s;
        const c = Math.cos(r) * this.dB;
        const n = Math.sin(r) * this.dB;
        bg.setTransform(c, n, -n, c, x * this.dB, y * this.dB);
        bg.drawImage(k.spr.c, -s / 2, -s / 2, s, s);
      }
    }
    fg.globalAlpha = bg.globalAlpha = 1;

    let i = 0;
    for (const l of open) if ((l.dirty || this.settle === "lamp") && (f + i++) % 4 === 0) l.draw(t);
  };

  /** One meltwater drop. */
  drip(x: number, y: number) {
    if (!this.still && this.bits.length < 200) this.bits.push({ x, y, vx: 0, vy: 10, spr: null, s: 1.9, rot: 0, vr: 0, life: 0, max: 1.1 });
  }

  private splash(x: number, y: number) {
    if (this.bits.length > 200) return;
    for (let i = 0; i < 3; i++) this.bits.push({ x, y, vx: range(-70, 70), vy: -range(70, 170), spr: null, s: 0.7 + rnd() * 0.7, rot: 0, vr: 0, life: 0, max: 0.34 });
  }
}

export const snowfall = typeof window === "undefined" ? (null as unknown as Snowfall) : new Snowfall();
