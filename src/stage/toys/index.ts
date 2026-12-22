import type { ComponentType } from "react";
import type { ToyId } from "@/content/projects";
import type { ToyProps } from "../act";
import { Bus, Camera, Ledger, Machine, People, Rice } from "./a";
import { Cricket, Knight, Notes, Package, Spools, Stamp } from "./b";
import { Bag, Books, Clapper, Coins, Ship } from "./c";

export const toys: Record<ToyId, ComponentType<ToyProps>> = {
  rice: Rice, ledger: Ledger, camera: Camera, bus: Bus, people: People, machine: Machine, stamp: Stamp, package: Package, notes: Notes,
  cricket: Cricket, knight: Knight, spools: Spools, coins: Coins, bag: Bag, ship: Ship, books: Books, clapper: Clapper,
};
