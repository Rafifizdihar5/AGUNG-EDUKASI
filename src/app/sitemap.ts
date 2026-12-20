import type { MetadataRoute } from "next";
import { PROGRAMS } from "@/lib/programs";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const statis = ["", "/tentang-kami", "/program", "/booking", "/kontak"].map((p) => ({ url: `${SITE.url}${p}` }));
  return [...statis, ...PROGRAMS.map((x) => ({ url: `${SITE.url}/program/${x.slug}` }))];
}
