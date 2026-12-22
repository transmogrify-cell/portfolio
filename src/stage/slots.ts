"use client";
import { create } from "zustand";

/**
 * A slot is an empty box in the page that the 3D stage draws into.
 * The page never imports three.js: it only registers slots, and the stage loads later.
 */
export type SlotLive = {
  /** The thing should act: hovered, focused or tapped. */
  act: boolean;
  /** Pointer inside the slot, -1 to 1, and whether it is there at all. */
  px: number;
  py: number;
  over: boolean;
  /** Scroll progress for pinned scenes, 0 to 1. */
  progress: number;
  [k: string]: unknown;
};
export type Slot = {
  id: string;
  kind: string;
  el: HTMLElement;
  live: SlotLive;
  pinned: boolean;
  props: Record<string, unknown>;
};

type Slots = { slots: Slot[]; add: (s: Slot) => void; drop: (id: string) => void; ready: boolean; loaded: number };
export const useSlots = create<Slots>((set) => ({
  slots: [],
  ready: false,
  loaded: 0,
  add: (s) => set((o) => ({ slots: [...o.slots.filter((x) => x.id !== s.id), s] })),
  drop: (id) => set((o) => ({ slots: o.slots.filter((x) => x.id !== id) })),
}));
