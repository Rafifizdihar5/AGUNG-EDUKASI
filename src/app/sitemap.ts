import type { MetadataRoute } from "next";
import { getPrograms } from "@/lib/data";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const PROGRAMS = await getPrograms();
  const statis = ["", "/tentang-kami", "/program", "/booking", "/kontak"].map((p) => ({ url: `${SITE.url}${p}` }));
  return [...statis, ...PROGRAMS.map((x) => ({ url: `${SITE.url}/program/${x.slug}` }))];
}
