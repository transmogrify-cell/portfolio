import { ChevronDown } from "lucide-react";
import { modelCredits, resourceCredits, type Credit } from "@/content/credits";
import { profile } from "@/content/profile";

const Row = ({ c }: { c: Credit }) => (
  <li>
    <a href={c.href} target="_blank" rel="noreferrer">{c.what}</a>
    <span>{c.by}</span>
    <span>{c.licenceHref ? <a href={c.licenceHref} target="_blank" rel="noreferrer">{c.licence}</a> : c.licence}</span>
    <span>{c.where}{c.changes && <>. {c.changes}</>}</span>
  </li>
);

/** Who made the models, type, weather and icons, folded away until someone asks. */
export function Footer() {
  return (
    <footer className="foot" data-quiet>
      <details>
        <summary><span>3D credits and resources</span><ChevronDown size={22} strokeWidth={2.4} aria-hidden /></summary>
        <h2 className="sub">3D models</h2>
        <ul>{modelCredits.map((c) => <Row key={c.what} c={c} />)}</ul>
        <h2 className="sub">Type, weather and icons</h2>
        <ul>{resourceCredits.map((c) => <Row key={c.what} c={c} />)}</ul>
      </details>
      <p>{profile.first} {profile.last}, {profile.city}. Weather by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>. <a href="https://github.com/transmogrify-cell/portfolio" target="_blank" rel="noreferrer">Source on GitHub</a>.</p>
    </footer>
  );
}
