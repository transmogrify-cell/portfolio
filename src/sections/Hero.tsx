"use client";
import { ArrowDown, ArrowUpRight, Waves } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { glide } from "@/components/Shell";
import { Magnet } from "@/components/Magnet";
import { MeltName } from "@/components/MeltName";
import { bySlug } from "@/content/projects";
import { profile } from "@/content/profile";
import { clamp } from "@/lib/base";
import { onTick, pointer } from "@/lib/ticker";
import { SlotBox } from "@/stage/SlotBox";
import { useSlots, type SlotLive } from "@/stage/slots";
import type { Spot } from "@/stage/scenes/Globe";
import { useSky } from "@/sky/store";
import { useRouter } from "next/navigation";

/** The snow globe. Scrolling takes you in through the glass, around the hill and up into the sky. */
export function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const live = useRef<SlotLive>(null);
  const spot = useRef<HTMLDivElement>(null);
  const grab = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const shakeIt = useRef<HTMLButtonElement>(null);
  const [focus, setFocus] = useState("");
  const [tour, setTour] = useState(false);
  const ready = useSlots((s) => s.ready);
  const router = useRouter();
  const seen = bySlug(focus);

  useEffect(() => {
    const l = live.current!;
    const g = grab.current!;
    l.spot = spot.current;
    l.dragX = 0;
    let from: { x: number; y: number; moved: number; id: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.button) return;
      from = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
      l.touch = e.pointerType === "touch";
      place(e);
    };
    const place = (e: PointerEvent) => {
      const r = g.getBoundingClientRect();
      l.px = ((e.clientX - r.left) / r.width) * 2 - 1;
      l.py = 1 - ((e.clientY - r.top) / r.height) * 2;
      l.over = true;
    };
    const move = (e: PointerEvent) => {
      place(e);
      if (!from) return;
      const dx = e.clientX - from.x;
      from.moved += Math.abs(dx) + Math.abs(e.clientY - from.y);
      from.x = e.clientX;
      from.y = e.clientY;
      if (from.moved > 6) {
        l.held = true;
        l.dragX = ((l.dragX as number) || 0) + dx * (l.touch ? 1.5 : 1);
      }
    };
    const up = (e: PointerEvent) => {
      const click = from && from.moved < 7 && e.type === "pointerup";
      from = null;
      l.held = false;
      if (e.pointerType === "touch") {
        l.over = false;
        if (click) {
          // First tap shows the name, a second tap on the same toy opens it.
          l.over = true;
          setTimeout(() => { l.over = false; }, 1600);
        }
      }
      if (click && l.focus && e.pointerType !== "touch") router.push(`/work/${l.focus}`);
    };
    const out = () => { l.over = false; if (!from) l.held = false; };
    g.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    g.addEventListener("pointerleave", out);

    let was = "";
    let onTour = false;
    const stop = onTick(() => {
      if (!wrap.current || !copy.current) return;
      const w = wrap.current!.getBoundingClientRect();
      const p = clamp(-w.top / (w.height - innerHeight));
      l.progress = p;
      const gone = clamp(p / 0.11);
      const still = !useSky.getState().motion;
      copy.current!.style.opacity = String(1 - gone);
      copy.current!.style.visibility = gone >= 1 ? "hidden" : "visible";
      if (!still) copy.current!.style.transform = `translate3d(0,${gone * -60}px,0)`;
      beam.current!.style.opacity = String(1 - clamp(p / 0.1));
      name.current!.style.opacity = String(1 - clamp((p - 0.1) / 0.1));
      g.style.cursor = l.held ? "grabbing" : l.focus ? "pointer" : "grab";
      if (!pointer.seen && !l.touch) l.over = false;
      const f = (l.focus as string) || "";
      if (f !== was) {
        was = f;
        setFocus(f);
      }
      const t = p > 0.2 && p < 0.79;
      shakeIt.current!.dataset.hide = String(p > 0.12);
      if (t !== onTour) {
        onTour = t;
        setTour(t);
      }
      const s = (l.spots as Spot[] | undefined)?.find((q) => q?.slug === f);
      if (s && tag.current) tag.current.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
    }, 25);
    return () => {
      stop();
      g.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      g.removeEventListener("pointerleave", out);
    };
  }, [router]);

  return (
    <section ref={wrap} id="top" className="hero" aria-label="Introduction">
      <div className="hero-pin">
        <div ref={name} className="hero-name">
          <MeltName />
        </div>
        <SlotBox kind="globe" pinned className="absolute inset-0" live={live} />
      </div>
      <div className="hero-pin hero-over">
        <div ref={beam} className="hero-beam" aria-hidden />
        <div ref={spot} className="hero-spot" aria-hidden />
        <div className="hero-load" data-ready={ready} aria-hidden>
          <i />
        </div>
        <div ref={grab} className="hero-grab" data-tour={tour} data-cursor={focus ? "Open" : "Spin"} aria-hidden />
        <div ref={copy} className="hero-copy" data-quiet>
          <h1 className="sr-only">{profile.first} {profile.last}, software developer in {profile.city}</h1>
          <p className="head hero-line">
            I build apps, teach browsers to see, and fix other people&rsquo;s code.
          </p>
          <p className="hero-intro">{profile.now}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Magnet>
              <a href="#work" className="btn btn-main" onClick={(e) => { e.preventDefault(); glide("#work"); }}>
                Explore my work <ArrowDown size={20} strokeWidth={2.4} aria-hidden />
              </a>
            </Magnet>
            <Magnet>
              <a href="#contact" className="btn btn-glass" onClick={(e) => { e.preventDefault(); glide("#contact"); }}>
                Contact me
              </a>
            </Magnet>
          </div>
        </div>
        <button ref={shakeIt} type="button" className="hero-shake glass" onClick={() => (live.current?.shake as (() => void) | undefined)?.()} data-hide="false">
          <Waves size={18} strokeWidth={2.4} aria-hidden /> Shake it
        </button>
        <div ref={tag} className="hero-tag" data-on={!!seen && !tour} aria-hidden>
          <span className="glass">{seen?.name}</span>
        </div>
        <div ref={card} className="hero-card" data-quiet data-on={tour && !!seen}>
          {seen && (
            <Link key={seen.slug} href={`/work/${seen.slug}`} className="glass" tabIndex={tour ? 0 : -1}>
              <b className="head">{seen.name}{seen.subject ? <span className="font-normal">, {seen.subject}</span> : null}</b>
              <span>{seen.line}</span>
              <ArrowUpRight size={24} strokeWidth={2.4} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
