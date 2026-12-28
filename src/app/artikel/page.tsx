import type { Metadata } from "next";
import Link from "next/link";
import { getArtikel } from "@/lib/konten";

export const revalidate = 60;
export const metadata: Metadata = { title: "Artikel Edukasi", description: "Artikel seputar outing class, belajar di luar kelas, dan tips menyiapkan kegiatan edukasi untuk sekolah dan komunitas." };
const tgl = (s: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(s + "T00:00:00Z"));

export default async function Artikel() {
  const daftar = await getArtikel();
  return (
    <div className="wrap py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Artikel edukasi</h1>
      <p className="mt-3 max-w-2xl text-laut/75">Tips dan wawasan seputar belajar di luar kelas.</p>
      {daftar.length === 0 ? <p className="mt-8 rounded-3xl border-2 border-dashed border-laut/20 p-10 text-center text-laut/60">Artikel pertama sedang disiapkan.</p> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {daftar.map((a) => (
            <article key={a.slug} className="group relative overflow-hidden rounded-3xl border border-laut/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-langit/15">
              <div className="aspect-[16/9] bg-gradient-to-br from-langit to-laut" style={a.gambarUrl ? { backgroundImage: `url(${a.gambarUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />
              <div className="p-5">
                <p className="text-xs font-semibold text-laut/55">{tgl(a.tanggal)}</p>
                <h2 className="mt-1 text-lg font-black leading-snug"><Link href={`/artikel/${a.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-langit">{a.judul}</Link></h2>
                <p className="mt-2 line-clamp-3 text-sm text-laut/70">{a.ringkas}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
