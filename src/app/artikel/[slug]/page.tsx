import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import IsiArtikel from "@/components/IsiArtikel";
import { getArtikel, getArtikelBySlug } from "@/lib/konten";
import { SITE } from "@/lib/site";

export const revalidate = 60;
export async function generateStaticParams() { return (await getArtikel()).map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getArtikelBySlug(params.slug); if (!a) return {};
  return { title: a.judul, description: a.ringkas, openGraph: { title: a.judul, description: a.ringkas, type: "article", images: a.gambarUrl ? [a.gambarUrl] : undefined } };
}
const tgl = (s: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(s + "T00:00:00Z"));

export default async function DetailArtikel({ params }: { params: { slug: string } }) {
  const a = await getArtikelBySlug(params.slug); if (!a) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: a.judul, description: a.ringkas, datePublished: a.tanggal, image: a.gambarUrl, author: { "@type": "Organization", name: SITE.nama }, publisher: { "@type": "Organization", name: SITE.nama } };
  return (
    <article className="wrap max-w-3xl py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Jejak halaman" className="text-sm text-laut/60"><Link href="/artikel" className="hover:text-langit">Artikel</Link> / {a.judul}</nav>
      <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">{a.judul}</h1>
      <p className="mt-3 text-sm text-laut/60">{tgl(a.tanggal)} · {SITE.nama}</p>
      {a.gambarUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.gambarUrl} alt="" className="mt-8 w-full rounded-3xl" />}
      <div className="mt-8"><IsiArtikel teks={a.isi} /></div>
      <div className="mt-12 rounded-3xl bg-langit p-8 text-center text-white">
        <p className="font-display text-2xl font-black">Tertarik mengajak siswa belajar di luar kelas?</p>
        <Link href="/program" className="btn mt-4 bg-white text-langit-dark hover:bg-embun">Lihat program</Link>
      </div>
    </article>
  );
}
