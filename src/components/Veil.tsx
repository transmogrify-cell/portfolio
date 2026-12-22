"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSky } from "@/sky/store";
import { useSlots } from "@/stage/slots";
import { holdScroll } from "./Shell";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const trim = (p: string) => p.replace(/\/+$/, "") || "/";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Page change: a snowdrift in the project's colour piles up over the screen, then melts away from the top. */
export function Veil() {
  const router = useRouter();
  const path = usePathname();
  const el = useRef<HTMLDivElement>(null);
  const covered = useRef(false);
  const rescue = useRef(0);
  const [word, setWord] = useState("");

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
      const to = new URL(a.href);
      if (trim(to.pathname) === trim(location.pathname) || /\.\w+$/.test(to.pathname) || !useSky.getState().motion) return;
      // Next's own link handler stands down once the click is cancelled.
      e.preventDefault();
      if (covered.current) return;
      covered.current = true;
      const v = el.current!;
      const css = getComputedStyle(a);
      for (const k of ["--main", "--deep"]) {
        const c = css.getPropertyValue(k);
        if (c) v.style.setProperty(k, c);
        else v.style.removeProperty(k);
      }
      setWord(a.dataset.veil ?? "");
      const href = to.pathname.slice(BASE.length) + to.search + to.hash;
      router.prefetch(href);
      v.dataset.on = "true";
      holdScroll(true);
      v.animate([{ transform: "translate3d(0,112%,0)" }, { transform: "none" }], { duration: 540, easing: "cubic-bezier(.6,.02,.18,1)", fill: "forwards" }).finished.then(() => {
        router.push(href);
        rescue.current = window.setTimeout(() => location.assign(to.href), 7000);
      });
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);

  useEffect(() => {
    if (!covered.current) return;
    clearTimeout(rescue.current);
    let alive = true;
    (async () => {
      // Give the new page's 3D a moment to appear, so the melt never reveals an empty stage.
      await wait(90);
      for (let i = 0; i < 12 && useSlots.getState().ready && useSlots.getState().slots.some((s) => s.live.visible === undefined); i++) await wait(50);
      await wait(140);
      if (!alive || !el.current) return;
      holdScroll(false);
      const v = el.current;
      await v.animate([{ transform: "none" }, { transform: "translate3d(0,112%,0)" }], { duration: 720, easing: "cubic-bezier(.62,.02,.3,1)", fill: "forwards" }).finished;
      v.dataset.on = "false";
      covered.current = false;
    })();
    return () => { alive = false; };
  }, [path]);

  return (
    <div ref={el} className="veil" data-on="false" aria-hidden>
      <svg viewBox="0 0 1440 150" preserveAspectRatio="none">
        <path className="veil-snow" d="M0 92C120 30 236 18 352 54s196 66 318 26S884-6 1010 22s168 74 262 62 120-46 168-40v112H0Z" />
        <path className="veil-body" d="M0 126C130 66 240 58 356 92s200 58 320 22 210-80 334-54 170 68 262 58 122-38 168-34v80H0Z" />
      </svg>
      <div><b className="head">{word}</b></div>
    </div>
  );
}
