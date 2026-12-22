import { ArrowUpRight, GitMerge, GitPullRequest } from "lucide-react";
import { fixes } from "@/content/open-source";

/** One row of a branch graph: merged work curves back into the trunk, open work waits at a ring. */
function Branch({ merged, last }: { merged: boolean; last: boolean }) {
  return (
    <svg viewBox="0 0 90 200" preserveAspectRatio="none" aria-hidden className="branch">
      <path d={`M16 0V${last ? 40 : 200}`} className="trunk" />
      <path d={merged ? "M16 18C16 62 66 44 66 88V104C66 150 16 136 16 182" : "M16 18C16 62 66 44 66 88V100"} className="twig" data-merged={merged} pathLength={1} />
    </svg>
  );
}

export function OpenSource() {
  const merged = fixes.filter((f) => f.state === "merged").length;
  return (
    <section id="open-source" className="wrap" aria-labelledby="os-h">
      <header className="work-head os-head" data-quiet>
        <h2 id="os-h" className="head big">Fixing other people&rsquo;s code.</h2>
        <p>Six pull requests to projects I didn&rsquo;t write, in five languages. {merged === 2 ? "Two" : merged} are merged. The rest are open and waiting for review.</p>
      </header>
      <ol className="fixes">
        {fixes.map((f, i) => {
          const done = f.state === "merged";
          const Mark = done ? GitMerge : GitPullRequest;
          return (
            <li key={f.pr}>
              <a href={f.href} target="_blank" rel="noreferrer" data-cursor="Read it on GitHub">
                <div className="fix-graph"><Branch merged={done} last={i === fixes.length - 1} /><i data-merged={done} /></div>
                <div className="fix-who" data-quiet>
                  <h3 className="head">{f.project}</h3>
                  <p>{f.what}</p>
                </div>
                <div className="fix-what" data-quiet>
                  <h4 className="sub">{f.title}</h4>
                  <p>{f.body}</p>
                  <p className="fix-ref">{f.pr}, {f.when}</p>
                </div>
                <span className="fix-state" data-merged={done}><Mark size={18} strokeWidth={2.4} aria-hidden /> {done ? "Merged" : "Open"}</span>
                <ArrowUpRight className="fix-go" size={30} strokeWidth={2.2} aria-hidden />
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
