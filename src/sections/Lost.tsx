"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";
import { useHover } from "@/stage/hover";

/** 404: nothing here but the robot and some snowballs. */
export function Lost() {
  const live = useRef<SlotLive>(null);
  const hover = useHover(live);
  const throwAt = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    (live.current?.throw as ((x: number, y: number) => void) | undefined)?.(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  };
  return (
    <section className="wrap lost" aria-labelledby="lost-h">
      <div data-quiet>
        <h1 id="lost-h" className="head big">This page melted.</h1>
        <p>The link may be old, or there&rsquo;s a typo in the address. The robot is still here if you&rsquo;d like to throw a snowball before you go.</p>
        <Link href="/" className="btn btn-main"><ArrowLeft size={20} strokeWidth={2.4} aria-hidden /> Back to the start</Link>
      </div>
      <div className="lost-box" data-cursor="Throw" onPointerUp={throwAt} {...hover}>
        <SlotBox kind="play" className="absolute inset-[-6%_-4%]" options={{ sign: "404" }} live={live} />
      </div>
    </section>
  );
}
