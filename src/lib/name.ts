import data from "./name-outlines.json";
import { clamp } from "./base";

type Glyph = { ops: string; adv: number[]; pts: number[][] };
const glyphs = data.glyphs as Record<string, Glyph>;
const LEVELS = data.years.length - 1;

export const LINES = ["HIMANSHU", "CHANDELA"] as const;
export const LINE_W = 8000;
/** Letters are 890 units tall. The rest is room for the round ones to overshoot. */
export const LINE_H = 930;
const TOP = 910;

/** Outline of one letter at a melt level from 0 (frozen) to 1, in line units, y down. */
export function letterPath(ch: string, level: number, x: number, scale: number) {
  const g = glyphs[ch];
  const at = clamp(level) * LEVELS;
  const i = Math.min(LEVELS - 1, Math.floor(at));
  const f = at - i;
  const a = g.pts[i];
  const b = g.pts[i + 1];
  const shift = x + ((g.adv[0] - (g.adv[i] + (g.adv[i + 1] - g.adv[i]) * f)) / 2) * scale;
  let d = "";
  let k = 0;
  const pt = () => {
    const px = a[k] + (b[k] - a[k]) * f;
    const py = a[k + 1] + (b[k + 1] - a[k + 1]) * f;
    k += 2;
    return `${(shift + px * scale).toFixed(1)} ${(TOP - py * scale).toFixed(1)}`;
  };
  for (const op of g.ops) d += op === "Z" ? "Z" : op === "Q" ? `Q${pt()} ${pt()}` : op === "C" ? `C${pt()} ${pt()} ${pt()}` : `${op}${pt()}`;
  return d;
}

/** Where each letter starts, with both lines stretched to the same width. */
export const letters = LINES.map((word) => {
  const total = [...word].reduce((s, c) => s + glyphs[c].adv[0], 0);
  const scale = LINE_W / total;
  let x = 0;
  return [...word].map((ch) => {
    const w = glyphs[ch].adv[0] * scale;
    const l = { ch, x, w, scale };
    x += w;
    return l;
  });
});

/** Live state shared with the glass globe, which bends these same letters. */
export const nameLive = {
  levels: [new Float32Array(8), new Float32Array(8)],
  version: 1,
  boxes: [null, null] as (HTMLElement | null)[],
  /** Where the globe's light falls on the letters: centre and reach, in line units from the first line. */
  light: { x: 5700, y: 1500, r: 6000 },
};
