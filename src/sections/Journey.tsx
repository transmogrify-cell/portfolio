"use client";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { journey } from "@/content/journey";
import { bySlug } from "@/content/projects";
import { clamp } from "@/lib/base";
import { onTick } from "@/lib/ticker";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";
import { useHover } from "@/stage/hover";

const KIND = { study: "Study", build: "Build", contest: "Contest", work: "Internship", open: "Open source" };

export function Journey() {
  const live = useRef<SlotLive>(null);
  const hover = useHover(live);
  const list = useRef<HTMLOListElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = [...list.current!.children] as HTMLElement[];
    let was = -1;
    return onTick(() => {
      // React clears refs a moment before it runs the cleanup below.
      if (!list.current || !pin.current) return;
      const box = list.current.getBoundingClientRect();
      if (box.bottom < -innerHeight || box.top > innerHeight * 2) return;
      const eye = innerHeight * (innerWidth < 860 ? 0.72 : 0.5);
      // Progress runs from one entry's middle to the next, so the robot reaches a flag as its entry reaches the eye line.
      // Stacked on a phone, the entries slide under the mountain. They fade out before they get there.
      const floor = innerWidth <= 860 ? pin.current.getBoundingClientRect().bottom - 12 : -1e4;
      const mids = items.map((e) => {
        const r = e.getBoundingClientRect();
        const under = String(r.top < floor);
        if (e.dataset.under !== under) e.dataset.under = under;
        return r.top + r.height / 2;
      });
      let p = 0;
      if (mids[0] >= eye) p = 0;
      else if (mids[mids.length - 1] <= eye) p = 1;
      else {
        const i = mids.findIndex((m) => m > eye) - 1;
        p = (i + (eye - mids[i]) / (mids[i + 1] - mids[i])) / (mids.length - 1);
      }
      live.current!.progress = clamp(p);
      const now = Math.round(p * (mids.length - 1));
      if (now !== was) {
        was = now;
        items.forEach((e, i) => (e.dataset.on = String(i === now)));
      }
    }, 24);
  }, []);
  return (
    <section id="journey" className="wrap journey" aria-labelledby="journey-h">
      <h2 id="journey-h" className="head big" data-quiet>Two years, twelve flags.</h2>
      <div className="climb">
        <div ref={pin} className="climb-pin" {...hover}>
          <SlotBox kind="climb" pinned className="climb-slot" live={live} />
        </div>
        <ol ref={list}>
          {journey.map((s) => (
            <li key={s.title} data-kind={s.kind} data-quiet>
              <p className="climb-when"><i aria-hidden /> {s.when} <span>{KIND[s.kind]}</span></p>
              <h3 className="head">{s.title}</h3>
              <p>{s.body}</p>
              {s.slug && <Link href={`/work/${s.slug}`} className="more">See {bySlug(s.slug)!.name} <ArrowUpRight size={19} strokeWidth={2.4} aria-hidden /></Link>}
              {s.href && <a href={s.href} target="_blank" rel="noreferrer" className="more">See the record <ArrowUpRight size={19} strokeWidth={2.4} aria-hidden /></a>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
