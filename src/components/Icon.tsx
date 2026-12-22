import { brandIcons, type BrandIconName } from "@/lib/brand-icons";

/** LinkedIn and Windows are not in Simple Icons, so these two are drawn here. */
const extra = {
  linkedin: "M4.6 8.6h3.9V21H4.6zM6.55 2.9a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5zM10.9 8.6h3.7v1.7h.05c.52-.95 1.78-1.95 3.66-1.95 3.9 0 4.62 2.5 4.62 5.8V21h-3.86v-6.05c0-1.45-.03-3.3-2.05-3.3-2.05 0-2.36 1.57-2.36 3.2V21H10.9z",
  windows: "M2 4.2 10.6 3v8.4H2zM11.8 2.8 22 1.4v10H11.8zM2 12.6h8.6V21L2 19.8zM11.8 12.6H22v10l-10.2-1.4z",
};
export function BrandIcon({ name, size = 22, tint = false, className = "" }: { name: BrandIconName | keyof typeof extra; size?: number; tint?: boolean; className?: string }) {
  const known = name in brandIcons ? brandIcons[name as BrandIconName] : null;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={`shrink-0 ${className}`} fill={tint && known ? known.hex : "currentColor"}>
      <path d={known ? known.path : extra[name as keyof typeof extra]} />
    </svg>
  );
}
