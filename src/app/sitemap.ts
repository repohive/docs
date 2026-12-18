import type { MetadataRoute } from "next";
import { DOC_PAGES } from "@/lib/docs-data";
import { DOCS_URL } from "@/lib/urls";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return DOC_PAGES.map((p) => ({
    url: `${DOCS_URL}${p.href === "/" ? "" : p.href}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: p.slug === "" ? 1.0 : 0.8,
  }));
}
