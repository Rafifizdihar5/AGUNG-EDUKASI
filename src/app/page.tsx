import Link from "next/link";
import ProgramCard from "@/components/ProgramCard";
import HeroTiket from "@/components/HeroTiket";
import Testimoni from "@/components/Testimoni";
import LogoMitra from "@/components/LogoMitra";
import Alur from "@/components/Alur";
import Faq from "@/components/Faq";
import { KATEGORI_LIST } from "@/lib/programs";
import { getPrograms } from "@/lib/data";
import { getKuotaUmum, getMitra, getTestimoni } from "@/lib/konten";
import { SITE, waLink } from "@/lib/site";

export const revalidate = 60;

const KEUNGGULAN = [
  ["Fasilitator ramah anak", "Pendamping mengajak peserta dari PAUD sampai mahasiswa belajar dengan cara yang menyenangkan."],
  ["Safety first", "Perlengkapan P3K tersedia dan setiap lokasi dipilih karena aman untuk rombongan."],
  ["Dokumentasi foto dan video", "Diberikan sebagai bonus untuk kenang-kenangan sekolah atau komunitas."],
];
const SOROTAN = ["kedok-ombo", "edutrain-mcc", "teknologi-robotic", "explore-singhasari", "rri", "teknologi-coding-ai"];
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default async function Beranda() {
  const [programs, mitra, testi, kuota] = await Promise.all([getPrograms(), getMitra(), getTestimoni(), getKuotaUmum()]);
  const sorotan = SOROTAN.map((s) => programs.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x);
  const jumlah = Object.fromEntries(KATEGORI_LIST.map((k) => [k, programs.filter((x) => x.kategori === k).length]));
  return (
    <>
      <section className="border-b border-laut/10 bg-awan">
        <div className="wrap grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:gap-14 md:py-20">
          <div>
            <h1 className="rise font-display text-4xl font-semibold leading-[1.15] sm:text-5xl">Outing class di Malang Raya untuk sekolah, komunitas, dan perusahaan</h1>
            <p className="rise mt-5 max-w-xl text-lg leading-relaxed text-sub" style={delay(80)}>
              {SITE.stat.program} program belajar langsung di peternakan, stasiun kereta, museum, studio radio, dan pusat teknologi, didampingi fasilitator ramah anak.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={delay(160)}>
              <Link href="/booking" className="btn-primary">Ajukan booking</Link>
              <Link href="/program" className="btn-ghost">Lihat {SITE.stat.program} program</Link>
            </div>
          </div>
          <HeroTiket jumlah={jumlah} />
        </div>
      </section>

      <section className="wrap py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.3fr] md:gap-16">
          <div>
            <h2 className="h2">Belajar yang relevan dan bisa langsung dipakai</h2>
            <p className="mt-4 leading-relaxed text-sub">
              Program lintas bidang, dari peternakan dan kereta api sampai robotik, coding, AI, serta kunjungan instansi dan sejarah. Setiap kegiatan dirancang supaya peserta pulang dengan pengetahuan yang aplikatif untuk zaman sekarang.
            </p>
            <dl className="mt-8 flex gap-8">
              {[[SITE.stat.lembaga, "lembaga klien"], [SITE.stat.event, "event diselenggarakan"], [SITE.stat.program, "program"]].map(([n, l]) => (
                <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-3xl font-semibold">{n}</dd><p className="mt-1 text-sm text-mute" aria-hidden>{l}</p></div>
              ))}
            </dl>
          </div>
          <ul className="divide-y divide-laut/10 border-y border-laut/10">
            {KEUNGGULAN.map(([j, i]) => (
              <li key={j} className="py-5"><h3 className="font-display text-lg font-semibold">{j}</h3><p className="mt-1 text-sub">{i}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap pb-16 md:pb-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h2">Program yang sering dipilih</h2>
          <Link href="/program" className="hidden min-h-[44px] items-center text-sm font-medium text-langit-dark hover:underline sm:flex">Lihat semua</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{sorotan.map((x) => <ProgramCard key={x.slug} program={x} />)}</div>
      </section>

      <Alur />

      <section className="wrap py-16 md:py-20">
        <h2 className="h2">Lembaga yang sudah bersama kami</h2>
        <div className="mt-8"><LogoMitra mitra={mitra} ringkas /></div>
      </section>

      <Testimoni TULISAN={testi.tulisan} VIDEO={testi.video} />
      <Faq maks={kuota.maks} min={kuota.min} />

      <section className="wrap pb-16">
        <div className="flex flex-col gap-6 rounded-2xl border border-laut/10 bg-awan p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold">Siap merencanakan kegiatan?</h2>
            <p className="mt-2 text-sub">Susun rencana kunjungan, ajukan booking, lalu admin menghubungi lewat WhatsApp.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/booking" className="btn-primary">Ajukan booking</Link>
            <a href={waLink("Halo Agung Edukasi, saya ingin konsultasi program.")} className="btn-ghost">Konsultasi via WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
