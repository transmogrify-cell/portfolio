"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { useToy } from "@/hooks/use-toy";
import { useLedge } from "@/hooks/use-ledge";
import { hueVars } from "@/lib/hue";
import { SlotBox } from "@/stage/SlotBox";

export function NextProject({ p }: { p: Project }) {
  const { live, ref, act, handlers } = useToy<HTMLElement>();
  const ledge = useLedge<HTMLDivElement>(12, 46);
  return (
    <section ref={ref} className="tile next" style={hueVars(p)} data-act={act} data-cursor="Open" aria-labelledby="next-h" {...handlers}>
      <div ref={ledge} className="absolute inset-0"><div className="tile-bg" /></div>
      <SlotBox kind="toy" className="tile-toy" options={{ toy: p.toy, shade: p.hue.deep, tint: p.hue.main }} live={live} />
      <div className="tile-text" data-quiet>
        <p>Next up</p>
        <h2 id="next-h" className="head">{p.name}</h2>
        <p className="tile-line">{p.line}</p>
        <span className="tile-go"><ArrowRight size={26} strokeWidth={2.4} aria-hidden /></span>
      </div>
      <Link href={`/work/${p.slug}`} className="tile-link" aria-label={`Next project: ${p.name}`} data-veil={p.name} />
    </section>
  );
}
