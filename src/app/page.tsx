import Link from "next/link";
import ProgramCard from "@/components/ProgramCard";
import { KATEGORI_LIST } from "@/lib/programs";
import { getPrograms } from "@/lib/data";
import HeroTickets from "@/components/HeroTickets";
import Testimoni from "@/components/Testimoni";
import LogoMitra from "@/components/LogoMitra";
import { SITE, waLink } from "@/lib/site";

const UNGGULAN = [
  { judul: "Fasilitator ramah anak", isi: "Pendamping terbiasa mengajak peserta dari PAUD sampai mahasiswa belajar dengan cara yang menyenangkan.", ikon: "🧸" },
  { judul: "Safety first", isi: "Perlengkapan P3K tersedia dan setiap lokasi dipilih karena aman untuk rombongan.", ikon: "🛟" },
  { judul: "Bonus dokumentasi", isi: "Foto dan video kegiatan diberikan untuk kenang-kenangan sekolah atau komunitas.", ikon: "📸" },
];
const SOROTAN = ["kedok-ombo", "edutrain-mcc", "teknologi-robotic", "explore-singhasari", "rri", "teknologi-coding-ai"];

export const revalidate = 60;

export default async function Beranda() {
  const programs = await getPrograms();
  const sorotan = SOROTAN.map((s) => programs.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x);
  const jumlah = Object.fromEntries(KATEGORI_LIST.map((k) => [k, programs.filter((x) => x.kategori === k).length]));
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-embun to-white">
        <div className="wrap grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Belajar di luar kelas, pulang membawa cerita.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-laut/80">
              Outing class dan edukasi luar kelas di Malang Raya untuk sekolah, komunitas, dan perusahaan. Pilih dari {SITE.stat.program} program, kami yang menemani di lapangan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/booking" className="btn-primary">Ajukan booking</Link>
              <Link href="/program" className="btn-ghost">Lihat {SITE.stat.program} program</Link>
            </div>
            <p className="mt-5 text-sm text-laut/70">Pembayaran dikoordinasikan lewat WhatsApp setelah jadwal disetujui.</p>
          </div>
          <HeroTickets jumlah={jumlah} />
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="h2 max-w-3xl">Kenapa sekolah, komunitas, dan organisasi memilih Agung Edukasi</h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <div className="rounded-3xl bg-laut p-7 text-white sm:p-9 lg:col-span-2">
            <h3 className="text-2xl font-extrabold leading-snug sm:text-3xl">Outing class yang beragam, dengan ilmu yang relevan dan bisa langsung dipakai</h3>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/80">
              {SITE.stat.program} program lintas bidang, dari peternakan dan kereta api sampai robotik, coding, AI, serta kunjungan instansi dan sejarah. Setiap kegiatan dirancang supaya peserta pulang dengan pengetahuan yang aplikatif untuk zaman sekarang.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {KATEGORI_LIST.map((k) => <span key={k} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">{k}</span>)}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-3xl bg-langit p-6 text-white">
              <p className="text-4xl font-extrabold">{SITE.stat.lembaga}</p>
              <p className="mt-1 text-sm text-white/85">lembaga sudah mempercayakan outing class kepada kami</p>
            </div>
            <div className="rounded-3xl bg-embun p-6">
              <p className="text-4xl font-extrabold text-langit-dark">{SITE.stat.event}</p>
              <p className="mt-1 text-sm text-laut/75">event telah kami selenggarakan</p>
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {UNGGULAN.map((u) => (
            <div key={u.judul} className="rounded-3xl bg-awan p-6">
              <span aria-hidden className="text-4xl">{u.ikon}</span>
              <h3 className="mt-3 text-lg font-extrabold">{u.judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-laut/75">{u.isi}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h2">Program yang sering dipilih</h2>
          <Link href="/program" className="hidden text-sm font-bold text-langit hover:underline sm:block">Semua program</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{sorotan.map((x) => <ProgramCard key={x.slug} program={x} />)}</div>
      </section>

      <section className="wrap py-16">
        <h2 className="h2">Lembaga yang sudah bersama kami</h2>
        <div className="mt-8"><LogoMitra /></div>
      </section>

      <Testimoni />

      <section className="wrap py-16">
        <div className="rounded-3xl bg-langit p-8 text-center text-white sm:p-12">
          <h2 className="h2">Siap merencanakan kegiatan?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Cek tanggal yang tersedia, pilih program, lalu ajukan booking. Admin akan menghubungi lewat WhatsApp.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/booking" className="btn bg-white text-langit-dark hover:bg-embun">Ajukan booking</Link>
            <a href={waLink("Halo Agung Edukasi, saya ingin konsultasi program.")} className="btn border-2 border-white/60 text-white hover:bg-white/10">Konsultasi via WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
