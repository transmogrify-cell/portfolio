"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSky } from "@/sky/store";

/** Headings drop into place letter by letter, the way the snow does. Loaded late, so it never delays the page. */
export function Settle() {
  const path = usePathname();
  const motion = useSky((s) => s.motion);
  useEffect(() => {
    if (!motion) return;
    let gone = false;
    let undo = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"), document.fonts.ready]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const ctx = gsap.context(() => {
        for (const el of document.querySelectorAll<HTMLElement>("h2.big, .proj-text h3")) {
          // Anything already on screen stays put.
          if (el.getBoundingClientRect().top < innerHeight) continue;
          const split = SplitText.create(el, { type: "words,chars" });
          gsap.from(split.chars, {
            y: "-0.95em",
            x: () => gsap.utils.random(-0.3, 0.3) + "em",
            rotation: () => gsap.utils.random(-22, 22),
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            stagger: { amount: Math.min(0.55, split.chars.length * 0.022), from: "random" },
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onComplete: () => split.revert(),
          });
        }
      });
      undo = () => ctx.revert();
    })();
    return () => {
      gone = true;
      undo();
    };
  }, [path, motion]);
  return null;
}
