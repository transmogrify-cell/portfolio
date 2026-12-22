"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/Icon";
import { Pill, Pills } from "@/components/Pill";
import { bySlug } from "@/content/projects";
import { arms } from "@/content/skills";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";
import { useHover } from "@/stage/hover";

export function Skills() {
  const live = useRef<SlotLive>(null);
  const hover = useHover(live);
  const [arm, setArm] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const a = arms[arm];
  const below = useRef(false);
  useEffect(() => {
    const q = matchMedia("(max-width: 960px)");
    const set = () => {
      below.current = q.matches;
      if (live.current) live.current.face = q.matches ? -Math.PI : -Math.PI / 2;
    };
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);
  useEffect(() => {
    if (live.current) {
      live.current.arm = arm;
      live.current.skill = -1;
    }
  }, [arm]);
  const poke = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * 0.07) return;
    const at = Math.atan2(x, -y) - (below.current ? Math.PI : Math.PI / 2);
    setArm((((arm + Math.round(at / (Math.PI / 3))) % 6) + 6) % 6);
  };
  return (
    <section id="skills" className="wrap skills" aria-labelledby="skills-h">
      <header className="work-head" data-quiet>
        <h2 id="skills-h" className="head big">Six arms, <span className="whitespace-nowrap">thirty-six</span> tools.</h2>
        <p>Turn the crystal, or pick an arm. Every tool shows the projects it was used in, so you can check.</p>
      </header>
      <div className="flake-grid">
        <div className="flake-box" onClick={poke} data-cursor="Turn" {...hover}>
          <SlotBox kind="flake" className="absolute inset-[-7%]" live={live} />
        </div>
        <div className="flake-side" style={{ "--arm": a.colour } as React.CSSProperties}>
          <div role="tablist" aria-label="Kinds of tools" className="flake-tabs" data-quiet>
            <Pills>
              {arms.map((k, i) => (
              <button
                key={k.id}
                ref={(b) => { tabs.current[i] = b; }}
                type="button"
                role="tab"
                id={`arm-${k.id}`}
                aria-selected={i === arm}
                aria-controls="arm-panel"
                tabIndex={i === arm ? 0 : -1}
                style={{ "--arm": k.colour } as React.CSSProperties}
                onClick={() => setArm(i)}
                onKeyDown={(e) => {
                  const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                  if (!s) return;
                  e.preventDefault();
                  const n = (i + s + 6) % 6;
                  setArm(n);
                  tabs.current[n]?.focus();
                }}
              >
                {i === arm && <Pill id="arm" />}
                <i aria-hidden /><span>{k.name}</span>
              </button>
            ))}
            </Pills>
          </div>
          <div id="arm-panel" role="tabpanel" aria-labelledby={`arm-${a.id}`} className="glass arm" key={a.id} data-quiet>
            <p className="sub arm-line">{a.line}</p>
            <ul>
              {a.skills.map((s, j) => (
                <li key={s.name} style={{ animationDelay: `${j * 0.045}s` }} onPointerEnter={() => { if (live.current) live.current.skill = j; }} onPointerLeave={() => { if (live.current) live.current.skill = -1; }}>
                  <span className="arm-icon" aria-hidden>{s.icon ? <BrandIcon name={s.icon} size={24} /> : <b>{s.name[0]}</b>}</span>
                  <div>
                    <h3>{s.name}</h3>
                    <p>
                      {s.used.map((u, n) => <span key={u}>{n > 0 && ", "}<Link href={`/work/${u}`}>{bySlug(u)!.name}</Link></span>)}
                      {s.note && <>{s.used.length > 0 && ". "}{s.note}</>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
