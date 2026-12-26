import type { MetadataRoute } from "next";
import { getPrograms } from "@/lib/data";
import { getArtikel } from "@/lib/konten";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [PROGRAMS, ARTIKEL] = await Promise.all([getPrograms(), getArtikel()]);
  const statis = ["", "/tentang-kami", "/program", "/galeri", "/testimoni", "/artikel", "/booking", "/kontak"].map((p) => ({ url: `${SITE.url}${p}` }));
  return [...statis, ...PROGRAMS.map((x) => ({ url: `${SITE.url}/program/${x.slug}` })), ...ARTIKEL.map((a) => ({ url: `${SITE.url}/artikel/${a.slug}`, lastModified: a.tanggal }))];
}
