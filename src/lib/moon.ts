const MONTH = 29.530588853;
/** A new moon that is known to the minute: 6 January 2000, 18:14 UTC. */
const NEW = Date.UTC(2000, 0, 6, 18, 14);

/** Age of the moon as a fraction of its cycle: 0 is new, 0.5 is full. */
export const moonPhase = (at = Date.now()) => (((at - NEW) / 864e5 / MONTH) % 1 + 1) % 1;
export const moonLit = (p: number) => (1 - Math.cos(p * Math.PI * 2)) / 2;
export const moonName = (p: number) => {
  const lit = moonLit(p);
  if (lit < 0.02) return "New moon";
  if (lit > 0.98) return "Full moon";
  if (Math.abs(lit - 0.5) < 0.06) return p < 0.5 ? "First quarter" : "Last quarter";
  return `${p < 0.5 ? "Waxing" : "Waning"} ${lit < 0.5 ? "crescent" : "gibbous"}`;
};
