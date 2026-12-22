"use client";
import { useEffect, useRef, useState } from "react";
import { FlakeMaker } from "@/components/FlakeMaker";
import { useHover } from "@/stage/hover";
import type { Clip } from "@/stage/robot";
import { SlotBox } from "@/stage/SlotBox";
import type { SlotLive } from "@/stage/slots";

const MOVES: [Clip, string][] = [["Dance", "Dance"], ["Jump", "Jump"], ["Wave", "Wave"], ["ThumbsUp", "Thumbs up"], ["Death", "Fall over"]];
const says = (n: number) => (n === 0 ? "Aim anywhere and throw." : n < 3 ? `${n} ${n === 1 ? "hit" : "hits"}. It noticed.` : n < 7 ? `${n} hits. Now it's running.` : `${n} hits. It would like you to stop.`);

/** The robot, a pile of snow, and a pair of scissors. */
export function Playground() {
  const live = useRef<SlotLive>(null);
  const hover = useHover(live);
  const [hits, setHits] = useState(0);
  useEffect(() => {
    live.current!.onHit = (n: number) => setHits(n);
  }, []);
  const throwAt = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    (live.current?.throw as ((x: number, y: number) => void) | undefined)?.(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  };
  return (
    <section id="play" className="wrap play" aria-labelledby="play-h">
      <header className="work-head" data-quiet>
        <h2 id="play-h" className="head big">Snowball fight.</h2>
        <p>The robot wanders about and minds its own business. Aim for the head and the snow stays on.</p>
      </header>
      <div className="play-grid">
        <div>
          <div className="play-box" data-cursor="Throw" onPointerUp={throwAt} {...hover}>
            <SlotBox kind="play" className="absolute inset-[-6%_-4%]" live={live} />
          </div>
          <div className="play-moves" data-quiet>
            <p aria-live="polite">{says(hits)}</p>
            <div>
              <button type="button" className="btn btn-main" onClick={() => (live.current?.toss as (() => void) | undefined)?.()}>Throw one</button>
              {MOVES.map(([clip, name]) => (
                <button key={clip} type="button" className="btn btn-glass" onClick={() => (live.current?.play as ((c: Clip) => void) | undefined)?.(clip)}>{name}</button>
              ))}
            </div>
          </div>
        </div>
        <FlakeMaker />
      </div>
    </section>
  );
}
