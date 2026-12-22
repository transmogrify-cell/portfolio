import type { ComponentType } from "react";
import type { Slot } from "../slots";
import { Climb } from "./Climb";
import { Flake } from "./Flake";
import { Globe } from "./Globe";
import { Moon } from "./Moon";
import { Play } from "./Play";
import { Post } from "./Post";
import { ToyScene } from "./ToyScene";

export const scenes: Record<string, ComponentType<{ slot: Slot }>> = {
  toy: ToyScene,
  globe: Globe,
  moon: Moon,
  flake: Flake,
  climb: Climb,
  play: Play,
  post: Post,
};
