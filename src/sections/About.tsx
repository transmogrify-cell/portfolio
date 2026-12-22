"use client";
import { ArrowUpRight } from "lucide-react";
import { useRef, useSyncExternalStore } from "react";
import { FrostPhoto } from "@/components/FrostPhoto";
import { BrandIcon } from "@/components/Icon";
import { RatingChart } from "@/components/RatingChart";
import { checkedOn, contests, profile } from "@/content/profile";
import { moonLit, moonName, moonPhase } from "@/lib/moon";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";
import { useHover } from "@/stage/hover";

const never = () => () => {};
const readMoon = () => {
  const p = moonPhase();
  return `${moonName(p)}, ${Math.round(moonLit(p) * 100)}% lit`;
};

export function About() {
  const moon = useRef<SlotLive>(null);
  const hover = useHover(moon);
  // Worked out in the browser: the page itself was built on some other night.
  const tonight = useSyncExternalStore(never, readMoon, () => "");
  return (
    <section id="about" className="wrap about" aria-labelledby="about-h">
      <div className="about-top">
        <h2 id="about-h" className="head big" data-quiet>Himanshu means the moon.</h2>
        <figure className="about-moon" {...hover}>
          <SlotBox kind="moon" className="absolute inset-0" live={moon} />
          <figcaption data-quiet>Tonight&rsquo;s moon{tonight && <b>{tonight}</b>}</figcaption>
        </figure>
        <p className="about-why" data-quiet>
          In Sanskrit, <i>hima</i> is snow and <i>anshu</i> is a ray of light. Together they&rsquo;re an old name for the moon. So this page snows through a Delhi winter, melts in a Delhi June, and shows the moon as it looks tonight.
        </p>
      </div>
      <div className="about-me">
        <FrostPhoto src="/himanshu-photo.webp" alt="Himanshu in a checked scarf, looking out over the hills" />
        <div data-quiet>
          <h3 className="head mid">Whole products, front to back.</h3>
          <p>The window on your desktop, the server behind it, the database, the payments. Right now that&rsquo;s Rice, an AI panel for Mac and Windows, and Flake FAR, an asset register that is already in production.</p>
          <p>Before those came models that train inside a browser tab, a bus planner built with a team of six for Smart India Hackathon, and one Java server written three ways.</p>
          <dl>
            <div><dt>Studying</dt><dd>{profile.study.degree}<br />{profile.study.school}, {profile.study.years}</dd></div>
            <div><dt>Based in</dt><dd>{profile.city}, India</dd></div>
            <div><dt>Looking for</dt><dd>{profile.lookingFor}</dd></div>
          </dl>
        </div>
      </div>
      <div className="scores">
        {contests.map((c) => (
          <a key={c.id} href={c.href} target="_blank" rel="noreferrer" className="score glass" data-quiet>
            <span className="flex items-center gap-2.5 text-[1.125rem] font-semibold"><BrandIcon name={c.id} size={24} /> {c.name}<ArrowUpRight size={20} strokeWidth={2.4} aria-hidden className="ml-auto" /></span>
            <strong className="ice" aria-label={`Peak rating ${c.peak}`}>{c.peak}</strong>
            <span><b>{c.rank}</b>, peak rating</span>
            <span>{c.solved}. {c.note}.</span>
          </a>
        ))}
        <div className="glass score-chart" data-quiet><RatingChart /></div>
        <p className="checked">Read from the public profiles on {checkedOn}.</p>
      </div>
    </section>
  );
}
