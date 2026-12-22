"use client";
import { useEffect, useId, useImperativeHandle, useRef, type CSSProperties, type Ref } from "react";
import { useSlots, type SlotLive } from "./slots";

type Props = {
  kind: string;
  pinned?: boolean;
  className?: string;
  style?: CSSProperties;
  options?: Record<string, unknown>;
  live?: Ref<SlotLive>;
};

const fresh = (): SlotLive => ({ act: false, px: 0, py: 0, over: false, progress: 0 });

export function SlotBox({ kind, pinned = false, className, style, options, live }: Props) {
  const id = useId();
  const el = useRef<HTMLDivElement>(null);
  const state = useRef<SlotLive>(null);
  if (state.current === null) state.current = fresh();
  useImperativeHandle(live, () => state.current!, []);
  const opts = useRef(options ?? {});
  useEffect(() => {
    const { add, drop } = useSlots.getState();
    add({ id, kind, el: el.current!, live: state.current!, pinned, props: opts.current });
    return () => drop(id);
  }, [id, kind, pinned]);
  return <div ref={el} className={className} style={style} aria-hidden data-slot={kind} />;
}
