import type { MetadataRoute } from "next";
import { SITE } from "@/content/profile";
import { asset } from "@/lib/base";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "Himanshu",
    description: SITE.description,
    start_url: asset("/"),
    display: "standalone",
    background_color: "#0B0F3C",
    theme_color: "#0B0F3C",
    icons: [
      { src: asset("/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: asset("/icon-maskable.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
