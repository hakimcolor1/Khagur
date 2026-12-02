import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/return-policy", "/privacy-policy", "/terms"].map((p) => ({
    url: `${SITE.url}${p}`,
    changeFrequency: p ? "yearly" : "weekly",
    priority: p ? 0.3 : 1,
  }));
}
