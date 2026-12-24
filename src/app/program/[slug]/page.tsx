import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrograms, getProgram } from "@/lib/data";
import ProgramCover from "@/components/ProgramCover";
import AksiProgram from "@/components/AksiProgram";
import { rupiah, waLink } from "@/lib/site";

export const revalidate = 60;

export async function generateStaticParams() { return (await getPrograms()).map((x) => ({ slug: x.slug })); }

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const x = await getProgram(params.slug);
  if (!x) return {};
  return { title: `${x.nama} – Program Edukasi`, description: `${x.ringkas} ${rupiah(x.harga)} per peserta, durasi ${x.durasi}. Terbuka untuk PAUD hingga mahasiswa dan umum.` };
}

export default async function DetailProgram({ params }: { params: { slug: string } }) {
  const x = await getProgram(params.slug);
  if (!x) notFound();
  return (
    <div className="wrap py-10">
      <nav aria-label="Jejak halaman" className="text-sm text-laut/60"><Link href="/program" className="hover:text-langit">Program</Link> / {x.nama}</nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="overflow-hidden rounded-3xl"><ProgramCover program={x} className="h-64 sm:h-80" /></div>
          <p className="mt-6 text-sm font-semibold text-langit">{x.kategori}</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-5xl">{x.nama}</h1>
          <p className="mt-3 text-lg text-laut/80">{x.ringkas}</p>

          <h2 className="mt-10 text-xl font-extrabold">Aktivitas</h2>
          <ul className="mt-3 space-y-2">{x.aktivitas.map((a) => <li key={a} className="flex gap-2"><span aria-hidden className="text-langit">✓</span>{a}</li>)}</ul>

          <h2 className="mt-10 text-xl font-extrabold">Benefit</h2>
          <ul className="mt-3 space-y-2">
            {["Fasilitator ramah anak", "Perlengkapan P3K dan lokasi aman", "Bonus dokumentasi foto dan video"].map((b) => <li key={b} className="flex gap-2"><span aria-hidden className="text-langit">✓</span>{b}</li>)}
          </ul>

          <h2 className="mt-10 text-xl font-extrabold">Catatan harga</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-laut/80">{x.catatan.map((c) => <li key={c}>{c}</li>)}</ul>
          <p className="mt-6 rounded-2xl bg-awan p-4 text-sm text-laut/80">Terbuka untuk semua jenjang, dari PAUD/KB/TK sampai mahasiswa, juga umum, komunitas, dan perusahaan.</p>
        </div>

        <aside className="h-fit rounded-3xl border border-laut/10 p-6 shadow-lg shadow-langit/10 lg:sticky lg:top-24">
          <p className="text-sm text-laut/60">Harga</p>
          <p className="text-3xl font-extrabold">{rupiah(x.harga)}<span className="text-sm font-semibold text-laut/60"> /pax</span></p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-laut/60">Durasi</dt><dd className="font-bold">{x.durasi}</dd></div>
            <div className="flex justify-between"><dt className="text-laut/60">Lokasi</dt><dd className="font-bold">{x.lokasi}</dd></div>
            <div className="flex justify-between"><dt className="text-laut/60">Jenis</dt><dd className="font-bold">{x.jenis}</dd></div>
          </dl>
          <Link href={`/booking?program=${x.slug}`} className="btn-primary mt-6 w-full">Ajukan booking</Link>
          <AksiProgram slug={x.slug} />
          <a href={waLink(`Halo Agung Edukasi, saya ingin bertanya tentang program ${x.nama}.`)} className="btn-ghost mt-3 w-full">Tanya via WhatsApp</a>
          <p className="mt-4 text-xs leading-relaxed text-laut/60">Pengajuan belum final. Pembayaran (DP atau pelunasan) dikoordinasikan lewat WhatsApp resmi setelah jadwal disetujui admin.</p>
        </aside>
      </div>
    </div>
  );
}
