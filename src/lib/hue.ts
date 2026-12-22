import type { Project } from "@/content/projects";

/* Project backgrounds run from a lit colour into near-black. Mixing the two directly turns muddy half way,
   so each step is worked out in OKLCH, which keeps the colour full while it darkens. */
type Lch = [number, number, number];
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function toLch(hex: string): Lch {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const k = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, k), Math.atan2(k, a)];
}
/** The nearest colour a screen can show with this lightness and hue. */
function toHex([L, C, H]: Lch) {
  for (let c = C; ; c -= 0.004) {
    const a = c * Math.cos(H);
    const k = c * Math.sin(H);
    const l = (L + 0.3963377774 * a + 0.2158037573 * k) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * k) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * k) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
    if (c <= 0 || rgb.every((v) => v > -0.0005 && v < 1.0005))
      return `#${rgb.map((v) => Math.round(gam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join("")}`;
  }
}

/** A project's colours as CSS variables: lit, glowing, low and the dark edge. */
export function hueVars(p: Project) {
  const [L, C, H] = toLch(p.hue.main);
  const to = toLch(p.hue.deep)[2];
  const turn = Math.atan2(Math.sin(to - H), Math.cos(to - H));
  return {
    "--light": p.hue.light,
    "--main": p.hue.main,
    "--deep": p.hue.deep,
    "--lit": toHex([L * 0.9, C * 1.05, H + turn * 0.08]),
    "--glow": toHex([0.47, Math.max(C, 0.19), H + turn * 0.3]),
    "--low": toHex([0.25, 0.14, H + turn * 0.62]),
    "--edge": toHex([0.115, 0.055, to]),
  } as React.CSSProperties;
}

/** Type size that lets a name's longest word fill the column, in vw. */
export const nameSize = (name: string, column = 44, cap = 15) => {
  const words = name.split(/[\s]|(?<=-)/);
  const longest = Math.max(...words.map((w) => w.length));
  return Math.min(words.length > 1 ? cap * 0.78 : cap, column / (longest * 0.665)).toFixed(2);
};
