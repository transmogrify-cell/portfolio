"use client";
import { useId, useRef, useState } from "react";
import { codeforcesHistory as data } from "@/content/profile";

const W = 640;
const H = 270;
const L = 52;
const R = 58;
const T = 26;
const B = 40;
const x = (i: number) => L + (i / (data.length - 1)) * (W - L - R);
const y = (v: number) => H - B - ((v - 200) / 1600) * (H - T - B);
const month = (d: string) => new Date(`${d.slice(0, 7)}-15`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.rating).toFixed(1)}`).join("");

/** Codeforces rating after each rated round. One line, so it needs no legend. */
export function RatingChart() {
  const [at, setAt] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const pick = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    setAt(Math.max(0, Math.min(data.length - 1, Math.round(((px - L) / (W - L - R)) * (data.length - 1)))));
  };
  const d = at === null ? null : data[at];
  return (
    <figure className="rating">
      <figcaption id={id} className="sub">Codeforces, from 388 to 1583 in eleven rated rounds</figcaption>
      <div className="relative">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-labelledby={id}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerDown={(e) => pick(e.clientX)}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
          onFocus={() => setAt((a) => a ?? data.length - 1)}
          onKeyDown={(e) => {
            const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!s) return;
            e.preventDefault();
            setAt((a) => Math.max(0, Math.min(data.length - 1, (a ?? 0) + s)));
          }}
        >
          {[400, 800, 1200, 1600].map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="grid-line" />
              <text x={L - 12} y={y(v) + 5} textAnchor="end">{v.toLocaleString("en")}</text>
            </g>
          ))}
          <text x={x(0)} y={H - 8} textAnchor="start">July 2025</text>
          <text x={x(4)} y={H - 8} textAnchor="middle">May 2026</text>
          <text x={x(10)} y={H - 8} textAnchor="middle">June 2026</text>
          <path d={`${line}L${x(10)} ${H - B}L${x(0)} ${H - B}Z`} className="wash" />
          {at !== null && <line x1={x(at)} x2={x(at)} y1={T - 8} y2={H - B} className="hair" />}
          <path d={line} className="line" pathLength={1} />
          {data.map((p, i) => (
            <circle key={i} cx={x(i)} cy={y(p.rating)} r={i === at ? 7 : 4.5} className="dot" />
          ))}
          <text x={x(0)} y={y(388) - 14} textAnchor="middle" className="tell">388</text>
          <text x={x(10)} y={y(1583) - 14} textAnchor="middle" className="tell">1583</text>
        </svg>
        {d && at !== null && (
          <div className="tip" style={{ left: `${(x(at) / W) * 100}%`, top: `${(y(d.rating) / H) * 100}%` }} data-side={at > 7 ? "left" : at < 3 ? "right" : "mid"}>
            <b>{d.rating}</b>
            <span>Round {at + 1}, {month(d.date)}</span>
          </div>
        )}
      </div>
      <details>
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th scope="col">Rated round</th><th scope="col">Month</th><th scope="col">Rating</th></tr></thead>
          <tbody>{data.map((p, i) => <tr key={i}><td>{i + 1}</td><td>{month(p.date)}</td><td>{p.rating}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
