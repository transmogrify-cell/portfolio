"use client";
import { ArrowUpRight, Code, Film, Globe2, Lock } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/Icon";
import { accessLabel, projects, type Project } from "@/content/projects";
import { useToy } from "@/hooks/use-toy";
import { useLedge } from "@/hooks/use-ledge";
import { hueVars } from "@/lib/hue";
import { SlotBox } from "@/stage/SlotBox";

const ACCESS = { live: Globe2, code: Code, video: Film, private: Lock };

function Tile({ p, shape }: { p: Project; shape: string }) {
  const { live, ref, act, handlers } = useToy<HTMLElement>();
  const ledge = useLedge<HTMLDivElement>(12, 46);
  const Access = ACCESS[p.access];
  return (
    <article ref={ref} className={`tile ${shape}`} style={hueVars(p)} data-act={act} data-cursor="Open" {...handlers}>
      <div ref={ledge} className="absolute inset-0"><div className="tile-bg" /></div>
      <SlotBox kind="toy" className="tile-toy" options={{ toy: p.toy, shade: p.hue.deep, tint: p.hue.main }} live={live} />
      <div className="tile-text">
        <div data-quiet>
          <h3 className="head">{p.name}{p.subject && <small>{p.subject}</small>}</h3>
          <p className="tile-line">{p.line}</p>
        </div>
        <div className="tile-more">
          <ul>
            {p.tech.slice(0, shape.includes("md") ? 4 : 6).map((t) => (
              <li key={t.name}>{t.icon && <BrandIcon name={t.icon} size={17} />}{t.name}</li>
            ))}
          </ul>
        </div>
        <div className="tile-foot" data-quiet>
          <p className="tile-meta">
            {p.kind}
            {p.when && <><br />{p.when}</>}
            <span><Access size={17} strokeWidth={2.4} aria-hidden /> {accessLabel[p.access]}</span>
          </p>
          <span className="tile-go"><ArrowUpRight size={26} strokeWidth={2.4} aria-hidden /></span>
        </div>
      </div>
      <Link href={`/work/${p.slug}`} className="tile-link" aria-label={`${p.name}: ${p.line}`} data-veil={p.name} />
    </article>
  );
}

function ShelfItem({ p }: { p: Project }) {
  const { live, ref, handlers } = useToy<HTMLAnchorElement>();
  return (
    <Link ref={ref} href={`/work/${p.slug}`} className="shelf-item" data-cursor="Open" data-veil={p.name} style={hueVars(p)} {...handlers}>
      <SlotBox kind="toy" className="tile-toy" options={{ toy: p.toy, shade: "#1c1954", zoom: 0.98, noFloor: true }} live={live} />
      <b>{p.name}</b>
      <span>{p.subject ?? p.line}</span>
    </Link>
  );
}

const XL = ["tile-wide", "tile-tall a", "tile-tall b", "tile-wide flip"];

export function Work() {
  const xl = projects.filter((p) => p.size === "xl");
  const md = projects.filter((p) => p.size === "md");
  const shelf = projects.filter((p) => p.size === "shelf");
  return (
    <section id="work" className="wrap" aria-labelledby="work-h">
      <header className="work-head" data-quiet>
        <h2 id="work-h" className="head big">Seventeen projects, seventeen toys.</h2>
        <p>Each toy acts out what its project does: the camera names an avocado, the stacks lose value at three different speeds. Open one to see how it was made.</p>
      </header>
      <div className="tiles">
        {xl.map((p, i) => <Tile key={p.slug} p={p} shape={XL[i]} />)}
        {md.map((p) => <Tile key={p.slug} p={p} shape="tile-md" />)}
      </div>
      <div className="shelf">
        <h3 className="head" data-quiet>Smaller ones, kept on the shelf</h3>
        <div className="shelf-row" data-lenis-prevent-touch>
          {shelf.map((p) => <ShelfItem key={p.slug} p={p} />)}
        </div>
      </div>
    </section>
  );
}
