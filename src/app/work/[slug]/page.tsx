import { ArrowUpRight, Lock, Play } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandIcon } from "@/components/Icon";
import { NextProject } from "@/components/NextProject";
import { ProjectToy } from "@/components/ProjectToy";
import { SITE, profile } from "@/content/profile";
import { accessLabel, bySlug, projects } from "@/content/projects";
import { asset } from "@/lib/base";
import { hueVars, nameSize } from "@/lib/hue";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  const title = p.subject ? `${p.name} (${p.subject})` : p.name;
  const url = `${SITE.url}/work/${p.slug}/`;
  const card = { url: `${SITE.url}/og/${p.slug}.jpg`, width: 1200, height: 630, alt: `${p.name}, with a 3D toy that ${p.toyDoes}` };
  return {
    title,
    description: p.line,
    alternates: { canonical: url },
    openGraph: { type: "article", title: `${title}, by ${SITE.name}`, description: p.line, url, siteName: SITE.name, locale: "en_IN", images: [card] },
    twitter: { card: "summary_large_image", title: `${title}, by ${SITE.name}`, description: p.line, images: [card] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const about = {
    "@context": "https://schema.org",
    "@type": p.kind.includes("app") || p.kind.includes("extension") || p.kind.includes("browser") ? "SoftwareApplication" : "CreativeWork",
    name: p.name,
    description: p.line,
    url: `${SITE.url}/work/${p.slug}/`,
    author: { "@type": "Person", name: SITE.name, url: `${SITE.url}/` },
    ...(p.when && { dateCreated: p.date }),
    keywords: p.tech.map((t) => t.name).join(", "),
  };
  return (
    <main id="main" className="proj" style={{ ...hueVars(p), "--fit": `${nameSize(p.name)}vw`, "--fit-s": `${nameSize(p.name, 88, 25)}vw` } as React.CSSProperties}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about).replace(/</g, "\\u003c") }} />
      <div className="proj-sky" aria-hidden />
      <article>
        <div className="proj-body">
          <ProjectToy toy={p.toy} does={p.toyDoes} shade={p.hue.deep} tint={p.hue.main} />
          <div className="proj-col">
          <header className="proj-top">
            <h1 className="head">{p.name.split(/(?<=-)/).map((s, i) => <span key={i}>{i > 0 && <wbr />}{s}</span>)}{p.subject && <small>{p.subject}</small>}</h1>
            <p className="proj-line" data-quiet>{p.line}</p>
            <div className="proj-links" data-quiet>
              {p.links.map((l, i) => (
                <a key={l.href} className={`btn ${i ? "btn-glass" : "btn-main"}`} href={l.href} target="_blank" rel="noreferrer">
                  {l.label} {p.access === "video" ? <Play size={19} strokeWidth={2.6} aria-hidden /> : <ArrowUpRight size={20} strokeWidth={2.4} aria-hidden />}
                </a>
              ))}
              {p.access === "private" && <Link className="btn btn-glass" href="/#contact"><Lock size={18} strokeWidth={2.4} aria-hidden /> Private code. Ask me about it</Link>}
            </div>
            <dl className="proj-facts" data-quiet>
              <div><dt>What</dt><dd>{p.kind}</dd></div>
              {p.when && <div><dt>When</dt><dd>{p.when}</dd></div>}
              <div><dt>See it</dt><dd>{accessLabel[p.access]}</dd></div>
            </dl>
          </header>

          <div className="proj-text" data-quiet>
            <section aria-label="Overview" className="proj-over">
              {p.overview.map((t, i) => <p key={t} data-beat={i ? undefined : ""}>{t}</p>)}
            </section>
            {p.features.length > 0 && (
              <section aria-labelledby="does">
                <h2 id="does" className="sub">What it does</h2>
                <ul className="proj-does">
                  {p.features.map((f) => <li key={f.title} data-beat=""><h3 className="head">{f.title}</h3><p>{f.body}</p></li>)}
                </ul>
              </section>
            )}
            {p.hard.length > 0 && (
              <section aria-labelledby="hard" className="proj-hard">
                <h2 id="hard" className="sub">The hard part</h2>
                {p.hard.map((h) => <div key={h.title} data-beat=""><h3 className="head">{h.title}</h3><p>{h.body}</p></div>)}
              </section>
            )}
            <section aria-labelledby="with" className="proj-with">
              <div>
                <h2 id="with" className="sub">Built with</h2>
                <ul>{p.tech.map((t) => <li key={t.name}>{t.icon ? <BrandIcon name={t.icon} size={24} /> : <i aria-hidden />}{t.name}</li>)}</ul>
              </div>
              {p.part.length > 0 && (
                <div>
                  <h2 className="sub">My part</h2>
                  <ul className="proj-part">{p.part.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              )}
            </section>
          </div>
          </div>
        </div>

        {p.shots && p.shots.length > 0 && (
          <section className="proj-shots" aria-label={`Screenshots of ${p.name}`}>
            {p.shots.map((s, i) => (
              <figure key={s.src} data-quiet data-place={s.pair ? "pair" : i === 0 && s.w / s.h > 1.45 ? "wide" : i % 2 ? "right" : "left"}>
                <Image src={asset(s.src)} alt={s.alt} width={s.w} height={s.h} />
                <figcaption>{s.caption}</figcaption>
              </figure>
            ))}
          </section>
        )}
      </article>
      <div className="proj-end">
        <NextProject p={next} />
        <nav className="proj-all" aria-labelledby="all-h" data-quiet>
          <h2 id="all-h" className="sub">All seventeen</h2>
          <ul>
            {projects.map((o) => (
              <li key={o.slug} style={hueVars(o)}><Link href={`/work/${o.slug}`} aria-current={o === p ? "page" : undefined} data-veil={o.name}>{o.name}</Link></li>
            ))}
          </ul>
          <p>Questions about {p.name}? <a href={`mailto:${profile.email}?subject=${encodeURIComponent(p.name)}`}>Write to me</a>.</p>
        </nav>
      </div>
    </main>
  );
}
