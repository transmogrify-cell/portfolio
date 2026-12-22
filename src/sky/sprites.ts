import { seeded } from "@/lib/base";

export type Sprite = { c: HTMLCanvasElement; s: number };
const X = 2.5;

/** Draws one small picture, `size` css px square, with the origin in the middle. */
function make(size: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 1): Sprite {
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(size * X);
  const g = c.getContext("2d")!;
  g.scale(X, X);
  g.translate(size / 2, size / 2);
  g.lineCap = g.lineJoin = "round";
  draw(g, seeded(seed * 7919));
  return { c, s: size };
}
const many = (n: number, f: (i: number) => Sprite) => Array.from({ length: n }, (_, i) => f(i));

/** Soft snow grain with a faint cool glow, as if it caught the moonlight. */
const grain = (d: number) =>
  make(d * 2, (g) => {
    const halo = g.createRadialGradient(0, 0, d * 0.3, 0, 0, d);
    halo.addColorStop(0, "rgba(164,192,255,.34)");
    halo.addColorStop(1, "rgba(164,192,255,0)");
    g.fillStyle = halo;
    g.fillRect(-d, -d, d * 2, d * 2);
    const core = g.createRadialGradient(-d * 0.1, -d * 0.12, 0, 0, 0, d * 0.62);
    core.addColorStop(0, "#fff");
    core.addColorStop(0.7, "rgba(255,255,255,.96)");
    core.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = core;
    g.beginPath();
    g.arc(0, 0, d * 0.62, 0, 7);
    g.fill();
  });

const crystal = (seed: number, R: number) =>
  make(R * 2 + 8, (g, r) => {
    const twigs = R < 9 ? [0.52 + r() * 0.1] : R < 13 ? [0.4 + r() * 0.08, 0.7 + r() * 0.06] : [0.34 + r() * 0.1, 0.56 + r() * 0.08, 0.77 + r() * 0.06];
    const len = twigs.map((t) => (1 - t) * (0.45 + r() * 0.5) + 0.12);
    const plate = R > 12 && r() > 0.4;
    const arm = () => {
      g.moveTo(0, 0);
      g.lineTo(0, -R);
      twigs.forEach((t, i) => {
        const y = -R * t;
        const l = R * len[i];
        g.moveTo(-l * 0.86, y - l * 0.5);
        g.lineTo(0, y);
        g.lineTo(l * 0.86, y - l * 0.5);
      });
      if (plate) {
        g.moveTo(-R * 0.13, -R * 0.2);
        g.lineTo(0, -R * 0.27);
        g.lineTo(R * 0.13, -R * 0.2);
      }
    };
    g.shadowColor = "rgba(142,178,255,.9)";
    g.shadowBlur = 5;
    g.strokeStyle = "#fff";
    g.lineWidth = Math.max(1.25, R * 0.115);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      arm();
      g.rotate(Math.PI / 3);
    }
    g.stroke();
  }, seed);

/** The visitor's own flake, mirrored twelve times from one drawn wedge. */
export function drawFlake(g: CanvasRenderingContext2D, strokes: number[][], R: number) {
  g.beginPath();
  for (let k = 0; k < 6; k++)
    for (const m of [1, -1]) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      g.scale(m, 1);
      for (const s of strokes) {
        if (s.length < 4) continue;
        g.moveTo(s[0] * R, -s[1] * R);
        for (let i = 2; i < s.length; i += 2) g.lineTo(s[i] * R, -s[i + 1] * R);
      }
      g.restore();
    }
  g.stroke();
}
export const ownFlake = (strokes: number[][], R: number) =>
  make(R * 2 + 10, (g) => {
    g.shadowColor = "rgba(142,178,255,.9)";
    g.shadowBlur = 5;
    g.strokeStyle = "#fff";
    g.lineWidth = Math.max(1.3, R * 0.09);
    drawFlake(g, strokes, R);
  });

const petal = (w: number, h: number, a: string, b: string, notch = 0, seed = 1) =>
  make(Math.max(w, h) + 6, (g) => {
    const grad = g.createLinearGradient(0, -h / 2, 0, h / 2);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    g.shadowColor = "rgba(60,20,40,.28)";
    g.shadowBlur = 2.5;
    g.shadowOffsetY = 1.5;
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, h / 2);
    g.bezierCurveTo(-w * 0.75, h * 0.15, -w * 0.55, -h * 0.5, -w * 0.12, -h / 2);
    g.lineTo(0, -h / 2 + notch);
    g.lineTo(w * 0.12, -h / 2);
    g.bezierCurveTo(w * 0.55, -h * 0.5, w * 0.75, h * 0.15, 0, h / 2);
    g.fill();
    g.shadowColor = "transparent";
    g.strokeStyle = "rgba(255,255,255,.45)";
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(0, h * 0.36);
    g.quadraticCurveTo(w * 0.05, 0, 0, -h * 0.3);
    g.stroke();
  }, seed);

const blossom = (R: number, n: number, fill: string, edge: string, heart: string, thin: number) =>
  make(R * 2 + 6, (g) => {
    g.shadowColor = "rgba(50,20,60,.3)";
    g.shadowBlur = 2.5;
    g.shadowOffsetY = 1.2;
    for (let i = 0; i < n; i++) {
      g.rotate((Math.PI * 2) / n);
      const grad = g.createLinearGradient(0, 0, 0, -R);
      grad.addColorStop(0, edge);
      grad.addColorStop(0.35, fill);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-R * thin, -R * 0.4, -R * thin * 0.9, -R, 0, -R * 0.94);
      g.bezierCurveTo(R * thin * 0.9, -R, R * thin, -R * 0.4, 0, 0);
      g.fill();
    }
    g.shadowColor = "transparent";
    g.fillStyle = heart;
    g.beginPath();
    g.arc(0, 0, R * 0.2, 0, 7);
    g.fill();
  });

const fluff = (R: number, seed: number) =>
  make(R * 2 + 4, (g, r) => {
    const mist = g.createRadialGradient(0, 0, 0, 0, 0, R);
    mist.addColorStop(0, "rgba(255,255,255,.95)");
    mist.addColorStop(0.45, "rgba(255,255,255,.55)");
    mist.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = mist;
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.95)";
    g.shadowColor = "rgba(255,190,170,.6)";
    g.shadowBlur = 3;
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < 30; i++) {
      const a = r() * 7;
      const l = R * (0.55 + r() * 0.45);
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a + 0.25) * l * 0.6, Math.sin(a + 0.25) * l * 0.6, Math.cos(a) * l, Math.sin(a) * l);
    }
    g.stroke();
    g.shadowColor = "transparent";
    g.fillStyle = "#6B3A22";
    g.beginPath();
    g.ellipse(0, R * 0.08, R * 0.1, R * 0.14, 0.4, 0, 7);
    g.fill();
  }, seed);

const powder = (R: number, rgb: string, seed: number) =>
  make(R * 2, (g, r) => {
    for (let i = 0; i < 9; i++) {
      const a = r() * 7;
      const d = r() * R * 0.42;
      const q = R * (0.32 + r() * 0.3);
      const m = g.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, q);
      m.addColorStop(0, `rgba(${rgb},.42)`);
      m.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = m;
      g.fillRect(-R, -R, R * 2, R * 2);
    }
    g.fillStyle = `rgba(${rgb},.85)`;
    for (let i = 0; i < 16; i++) {
      const a = r() * 7;
      const d = Math.sqrt(r()) * R * 0.72;
      g.beginPath();
      g.arc(Math.cos(a) * d, Math.sin(a) * d, 0.5 + r() * 0.8, 0, 7);
      g.fill();
    }
  }, seed);

const drop = (h: number, a: number) =>
  make(h + 2, (g) => {
    const m = g.createLinearGradient(0, -h / 2, 0, h / 2);
    m.addColorStop(0, "rgba(255,255,255,0)");
    m.addColorStop(0.75, `rgba(255,255,255,${a})`);
    m.addColorStop(1, `rgba(150,206,255,${a})`);
    g.strokeStyle = m;
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(0, -h / 2);
    g.lineTo(0, h / 2);
    g.stroke();
  });

const ember = (R: number) =>
  make(R * 2, (g) => {
    const m = g.createRadialGradient(0, 0, 0, 0, 0, R);
    m.addColorStop(0, "#FFFDF0");
    m.addColorStop(0.16, "#FFE9A6");
    m.addColorStop(0.4, "rgba(255,178,46,.55)");
    m.addColorStop(1, "rgba(255,140,40,0)");
    g.fillStyle = m;
    g.fillRect(-R, -R, R * 2, R * 2);
  });

const streak = (w: number, col: string, a: number) =>
  make(w + 4, (g) => {
    const m = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    m.addColorStop(0, `rgba(${col},0)`);
    m.addColorStop(0.6, `rgba(${col},${a})`);
    m.addColorStop(1, `rgba(${col},0)`);
    g.strokeStyle = m;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-w / 2, 0);
    g.lineTo(w / 2, 0);
    g.stroke();
  });

const mote = (R: number, col: string) =>
  make(R * 2 + 2, (g) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.fill();
  });

const kite = (a: string, b: string, R: number) =>
  make(R * 3.4, (g) => {
    g.translate(0, -R * 0.55);
    g.strokeStyle = "rgba(255,255,255,.5)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, R);
    g.bezierCurveTo(R * 0.5, R * 1.4, -R * 0.5, R * 1.8, R * 0.2, R * 2.2);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i % 2 ? a : b;
      g.beginPath();
      g.arc([R * 0.2, -R * 0.04, R * 0.1][i], R * (1.32 + i * 0.36), R * 0.11, 0, 7);
      g.fill();
    }
    g.shadowColor = "rgba(20,18,58,.28)";
    g.shadowBlur = 6;
    g.shadowOffsetY = 4;
    g.fillStyle = a;
    g.beginPath();
    g.moveTo(0, -R);
    g.lineTo(R * 0.86, 0);
    g.lineTo(0, R);
    g.lineTo(-R * 0.86, 0);
    g.closePath();
    g.fill();
    g.shadowColor = "transparent";
    g.fillStyle = b;
    g.beginPath();
    g.moveTo(0, -R);
    g.lineTo(R * 0.86, 0);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(0, R);
    g.lineTo(-R * 0.86, 0);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.75)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, -R);
    g.lineTo(0, R);
    g.moveTo(-R * 0.86, 0);
    g.quadraticCurveTo(0, -R * 0.55, R * 0.86, 0);
    g.stroke();
  });

/** Small clay lamp that sits on ledges in November. */
const lamp = () =>
  make(34, (g) => {
    const m = g.createRadialGradient(0, -5, 0, 0, -5, 16);
    m.addColorStop(0, "rgba(255,214,110,.95)");
    m.addColorStop(1, "rgba(255,170,60,0)");
    g.fillStyle = m;
    g.fillRect(-17, -17, 34, 34);
    g.fillStyle = "#FFF3C4";
    g.beginPath();
    g.moveTo(0, -11);
    g.quadraticCurveTo(4.4, -3, 0, -1.5);
    g.quadraticCurveTo(-4.4, -3, 0, -11);
    g.fill();
    g.fillStyle = "#B4482A";
    g.beginPath();
    g.moveTo(-9, 0);
    g.quadraticCurveTo(0, 13, 9, 0);
    g.quadraticCurveTo(0, 3.4, -9, 0);
    g.fill();
  });

const cache = new Map<string, Sprite[]>();
const keep = (k: string, f: () => Sprite[]) => {
  let v = cache.get(k);
  if (!v) cache.set(k, (v = f()));
  return v;
};

export const sprites = {
  grain: () => keep("grain", () => [grain(3.4), grain(4.6), grain(6), grain(7.6)]),
  crystal: () => keep("crystal", () => many(4, (i) => crystal(i + 3, 9.5 + i * 2.6))),
  glitter: () => keep("glitter", () => [grain(1.9), grain(2.6), ...many(3, (i) => crystal(i + 31, 4.5 + i))]),
  mustard: () => keep("mustard", () => [blossom(8, 4, "#FFE33B", "#F0B400", "#C98A00", 0.62), blossom(6.4, 4, "#FFEC66", "#F5C000", "#C98A00", 0.6), petal(7, 11, "#FFF07A", "#FFCB05", 0, 2)]),
  gulal: () => keep("gulal", () => ["255,46,136", "40,200,255", "255,176,32", "126,224,60", "150,84,255"].map((c, i) => powder(20 + (i % 3) * 5, c, i + 1))),
  fluff: () => keep("fluff", () => many(4, (i) => fluff(10 + i * 2.4, i + 1))),
  amaltas: () => keep("amaltas", () => [petal(12, 17, "#FFF08A", "#FFC400", 1.5), petal(10, 14, "#FFF6AE", "#FFD21F", 1), blossom(11, 5, "#FFE95C", "#FFBE0A", "#B7791F", 0.5)]),
  dust: () => keep("dust", () => [streak(34, "255,186,110", 0.5), streak(22, "255,214,150", 0.5), mote(1.3, "rgba(255,196,120,.75)"), mote(0.9, "rgba(255,214,160,.7)"), petal(8, 14, "#F0B673", "#B4702E", 0, 5)]),
  rain: () => keep("rain", () => [drop(34, 0.9), drop(46, 0.8), drop(24, 0.95)]),
  harsingar: () => keep("harsingar", () => [blossom(11, 6, "#FFFFFF", "#FF7A1A", "#FF5A00", 0.46), blossom(9, 6, "#FFFBF6", "#FF8A3A", "#FF5A00", 0.44)]),
  marigold: () => keep("marigold", () => [petal(8, 15, "#FFC043", "#FF7A00", 2), petal(7, 13, "#FF9D1F", "#E85D00", 1.5), petal(9, 13, "#FFD75E", "#FF9500", 2), blossom(11, 11, "#FFA51F", "#FF7300", "#C94A00", 0.32)]),
  ember: () => keep("ember", () => [ember(7), ember(10), ember(14)]),
  lamp: () => keep("lamp", () => [lamp()]),
  kite: () => keep("kite", () => [kite("#FF5A3C", "#FFD02E", 24), kite("#8B6CFF", "#C6FF3D", 20), kite("#FF6FB1", "#FFFFFF", 27), kite("#00A86B", "#FF9A3D", 18)]),
};
