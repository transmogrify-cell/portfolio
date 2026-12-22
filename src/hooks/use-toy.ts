"use client";
import { useEffect, useRef, useState } from "react";
import { onTick } from "@/lib/ticker";
import { useHover } from "@/stage/hover";
import type { SlotLive } from "@/stage/slots";

/** Wakes a toy when it is hovered or focused. On touch screens, the one nearest the middle wakes up. */
export function useToy<T extends HTMLElement>() {
  const live = useRef<SlotLive>(null);
  const ref = useRef<T>(null);
  const [act, setAct] = useState(false);
  const handlers = useHover(live, setAct);
  useEffect(() => {
    if (!matchMedia("(hover: none)").matches) return;
    let was = false;
    let n = 0;
    return onTick(() => {
      if (++n % 8) return;
      const r = ref.current?.getBoundingClientRect();
      if (!r || !live.current) return;
      const on = r.top < innerHeight * 0.52 && r.bottom > innerHeight * 0.48 && r.left < innerWidth * 0.6 && r.right > innerWidth * 0.4;
      if (on !== was) {
        was = on;
        live.current.act = on;
        setAct(on);
      }
    }, 27);
  }, []);
  return { live, ref, act, handlers };
}
