import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrograms, getProgram } from "@/lib/data";
import { KATEGORI_META } from "@/lib/programs";
import ProgramCover from "@/components/ProgramCover";
import AksiProgram from "@/components/AksiProgram";
import { Sobekan } from "@/components/ProgramCard";
import Icon from "@/components/Icon";
import { rupiah, waLink } from "@/lib/site";

export const revalidate = 60;
export async function generateStaticParams() { return (await getPrograms()).map((x) => ({ slug: x.slug })); }

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const x = await getProgram(params.slug);
  if (!x) return {};
  return { title: `${x.nama} – Program Edukasi`, description: `${x.ringkas} ${rupiah(x.harga)} per peserta, durasi ${x.durasi}. Terbuka untuk PAUD hingga mahasiswa dan umum.` };
}

const Daftar = ({ judul, item }: { judul: string; item: string[] }) => (
  <section className="mt-10">
    <h2 className="font-display text-xl font-semibold">{judul}</h2>
    <ul className="mt-3 space-y-2">{item.map((a) => <li key={a} className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-langit-dark" />{a}</li>)}</ul>
  </section>
);

export default async function DetailProgram({ params }: { params: { slug: string } }) {
  const x = await getProgram(params.slug);
  if (!x) notFound();
  const meta = KATEGORI_META[x.kategori];
  return (
    <div className="wrap py-10">
      <nav aria-label="Jejak halaman" className="text-sm text-mute"><Link href="/program" className="hover:text-langit-dark">Program</Link> / {x.nama}</nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div>
          <p className="flex items-center gap-2 text-sm text-mute"><i aria-hidden className="h-2 w-2 rounded-full" style={{ background: meta.titik }} />{x.kategori}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">{x.nama}</h1>
          <p className="mt-3 max-w-2xl text-lg text-sub">{x.ringkas}</p>
          <ProgramCover program={x} className="mt-8 aspect-[16/9] rounded-2xl" />
          <Daftar judul="Aktivitas" item={x.aktivitas} />
          <Daftar judul="Benefit" item={["Fasilitator ramah anak", "Perlengkapan P3K dan lokasi aman", "Bonus dokumentasi foto dan video"]} />
          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold">Catatan harga</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sub">{x.catatan.map((c) => <li key={c}>{c}</li>)}</ul>
            <p className="mt-5 text-sub">Terbuka untuk semua jenjang, dari PAUD/KB/TK sampai mahasiswa, juga umum, komunitas, dan perusahaan.</p>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-laut/10 bg-white lg:sticky lg:top-24">
          <div className="p-6">
            <p className="text-sm text-mute">Harga per peserta</p>
            <p className="mt-1 font-display text-3xl font-semibold">{rupiah(x.harga)}</p>
            <dl className="mt-5 space-y-2 text-sm">
              {[["Durasi", x.durasi], ["Lokasi", x.lokasi], ["Jenis", x.jenis]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-mute">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
          </div>
          <Sobekan />
          <div className="p-6">
            <Link href={`/booking?program=${x.slug}`} className="btn-primary w-full">Ajukan booking</Link>
            <AksiProgram slug={x.slug} />
            <a href={waLink(`Halo Agung Edukasi, saya ingin bertanya tentang program ${x.nama}.`)} className="mt-4 block text-center text-sm font-medium text-langit-dark hover:underline">Tanya lewat WhatsApp</a>
            <p className="mt-4 text-xs leading-relaxed text-mute">Pengajuan belum final. Pembayaran (DP atau pelunasan) dikoordinasikan lewat WhatsApp resmi setelah jadwal disetujui admin.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
