"use client";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HI_DEVA } from "@/lib/devanagari";
import { Pill, Pills } from "./Pill";
import { glide, holdScroll } from "./Shell";
import { SkyDial } from "./SkyDial";

const LINKS = [["about", "About"], ["work", "Work"], ["open-source", "Open source"], ["skills", "Skills"], ["journey", "Journey"], ["play", "Play"], ["contact", "Contact"]] as const;

export function Nav() {
  const path = usePathname();
  const home = path === "/";
  const [here, setHere] = useState("");
  const [menu, setMenu] = useState(false);
  const [deep, setDeep] = useState(false);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!home) return;
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setHere(e.target.id === "top" ? "" : e.target.id)), { rootMargin: "-45% 0px -54% 0px" });
    document.querySelectorAll("main > [id]").forEach((s) => seen.observe(s));
    return () => { seen.disconnect(); setHere(""); };
  }, [home]);
  useEffect(() => {
    if (home) return;
    const see = () => setDeep(scrollY > 60);
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, [home]);
  useEffect(() => {
    holdScroll(menu);
    if (!menu) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); holdScroll(false); };
  }, [menu]);

  const go = (id: string) => (e: React.MouseEvent) => {
    setMenu(false);
    if (!home || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    holdScroll(false);
    glide(`#${id}`);
    history.replaceState(history.state, "", id === "top" ? location.pathname : `#${id}`);
  };

  return (
    <header ref={bar} className="nav" data-fade={home ? here !== "" : deep && !path.startsWith("/work")}>
      <Link href="/#top" className="nav-mark glass" data-quiet onClick={go("top")} aria-label="Himanshu Chandela, back to the top">
        <svg viewBox={`-60 -980 ${HI_DEVA.width + 120} 1120`} aria-hidden><path d={HI_DEVA.d} /></svg>
      </Link>
      <nav className="nav-links glass" aria-label="Sections" data-quiet>
        <Pills>
          {LINKS.map(([id, name]) => {
            const on = home ? here === id : id === "work" && path.startsWith("/work");
            return <Link key={id} href={`/#${id}`} onClick={go(id)} aria-current={on ? "true" : undefined}>{on && <Pill id="nav" />}<span>{name}</span></Link>;
          })}
        </Pills>
      </nav>
      <div className="flex gap-2">
        <SkyDial />
        <button type="button" className="nav-menu glass" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu((m) => !m)}>
          {menu ? <X size={22} strokeWidth={2.4} aria-hidden /> : <Menu size={22} strokeWidth={2.4} aria-hidden />}
          <span className="sr-only">Menu</span>
        </button>
      </div>
      <div id="menu" className="menu" data-open={menu} inert={!menu}>
        {LINKS.map(([id, name], i) => (
          <Link key={id} href={`/#${id}`} onClick={go(id)} className="head" style={{ transitionDelay: menu ? `${0.05 + i * 0.035}s` : "0s" }}>{name}</Link>
        ))}
      </div>
    </header>
  );
}
