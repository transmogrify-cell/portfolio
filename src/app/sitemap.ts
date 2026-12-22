import type { MetadataRoute } from "next";
import { SITE } from "@/content/profile";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE.url}/`, priority: 1 }, ...projects.map((p) => ({ url: `${SITE.url}/work/${p.slug}/`, priority: p.size === "xl" ? 0.8 : 0.6 }))];
}
