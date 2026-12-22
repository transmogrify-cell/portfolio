"use client";
import { LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { useSky } from "@/sky/store";

const features = () => import("./pill-motion").then((f) => f.default);

/** Wrap a row of links or tabs in this, and put a Pill in the chosen one. */
export function Pills({ children }: { children: React.ReactNode }) {
  const motion = useSky((s) => s.motion);
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion={motion ? "never" : "always"}>{children}</MotionConfig>
    </LazyMotion>
  );
}

/** The highlight behind the chosen item. It slides from the old one to the new one instead of blinking across. */
export function Pill({ id }: { id: string }) {
  return <m.span layoutId={id} className="pill" style={{ borderRadius: 99 }} transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.9 }} aria-hidden />;
}
