import Link from "next/link";
import ProgramCard from "@/components/ProgramCard";
import HeroTickets from "@/components/HeroTickets";
import Testimoni from "@/components/Testimoni";
import LogoMarquee from "@/components/LogoMarquee";
import Alur from "@/components/Alur";
import Faq from "@/components/Faq";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import Magnetic from "@/components/Magnetic";
import Icon from "@/components/Icon";
import { KATEGORI_LIST } from "@/lib/programs";
import { getPrograms } from "@/lib/data";
import { getKuotaUmum, getMitra, getTestimoni } from "@/lib/konten";
import { SITE, waLink } from "@/lib/site";

export const revalidate = 60;

const UNGGULAN = [
  { judul: "Fasilitator ramah anak", isi: "Pendamping terbiasa mengajak peserta dari PAUD sampai mahasiswa belajar dengan cara yang menyenangkan.", ikon: "smile" },
  { judul: "Safety first", isi: "Perlengkapan P3K tersedia dan setiap lokasi dipilih karena aman untuk rombongan.", ikon: "shield" },
  { judul: "Bonus dokumentasi", isi: "Foto dan video kegiatan diberikan untuk kenang-kenangan sekolah atau komunitas.", ikon: "camera" },
];
const SOROTAN = ["kedok-ombo", "edutrain-mcc", "teknologi-robotic", "explore-singhasari", "rri", "teknologi-coding-ai"];
const angka = (s: string) => parseInt(s, 10) || 0;

export default async function Beranda() {
  const [programs, mitra, testi, kuota] = await Promise.all([getPrograms(), getMitra(), getTestimoni(), getKuotaUmum()]);
  const sorotan = SOROTAN.map((s) => programs.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x);
  const jumlah = Object.fromEntries(KATEGORI_LIST.map((k) => [k, programs.filter((x) => x.kategori === k).length]));
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-embun to-white">
        <div className="wrap grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">
              <span className="rise block">Belajar di luar kelas,</span>
              <span className="rise block" style={{ "--d": "90ms" } as React.CSSProperties}>pulang membawa</span>
              <span className="rise block text-langit" style={{ "--d": "180ms" } as React.CSSProperties}>cerita.</span>
            </h1>
            <p className="rise mt-5 max-w-xl text-lg leading-relaxed text-laut/80" style={{ "--d": "300ms" } as React.CSSProperties}>
              Outing class dan edukasi luar kelas di Malang Raya untuk sekolah, komunitas, dan perusahaan. Pilih dari {SITE.stat.program} program, kami yang menemani di lapangan.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--d": "420ms" } as React.CSSProperties}>
              <Magnetic><Link href="/booking" className="btn-primary">Ajukan booking</Link></Magnetic>
              <Magnetic><Link href="/program" className="btn-ghost">Lihat {SITE.stat.program} program</Link></Magnetic>
            </div>
            <p className="rise mt-5 text-sm text-laut/70" style={{ "--d": "520ms" } as React.CSSProperties}>Pembayaran dikoordinasikan lewat WhatsApp setelah jadwal disetujui.</p>
          </div>
          <HeroTickets jumlah={jumlah} />
        </div>
      </section>

      <section className="wrap py-16">
        <Reveal><h2 className="h2 max-w-3xl">Kenapa sekolah, komunitas, dan organisasi memilih Agung Edukasi</h2></Reveal>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <div className="h-full rounded-3xl bg-laut p-7 text-white sm:p-9">
              <h3 className="text-2xl font-black leading-snug sm:text-3xl">Outing class yang beragam, dengan ilmu yang relevan dan bisa langsung dipakai</h3>
              <p className="mt-4 max-w-2xl leading-relaxed text-white/80">
                {SITE.stat.program} program lintas bidang, dari peternakan dan kereta api sampai robotik, coding, AI, serta kunjungan instansi dan sejarah. Setiap kegiatan dirancang supaya peserta pulang dengan pengetahuan yang aplikatif untuk zaman sekarang.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {KATEGORI_LIST.map((k) => <Link key={k} href={`/program?kategori=${encodeURIComponent(k)}`} className="min-h-[40px] rounded-full bg-white/10 px-4 py-2 text-sm font-bold transition hover:bg-white hover:text-langit-dark">{k}</Link>)}
              </div>
            </div>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <Reveal delay={100}><div className="h-full rounded-3xl bg-langit p-6 text-white"><p className="font-display text-5xl font-black"><CountUp to={angka(SITE.stat.lembaga)} suffix="+" /></p><p className="mt-1 text-sm text-white/85">lembaga sudah mempercayakan outing class kepada kami</p></div></Reveal>
            <Reveal delay={200}><div className="h-full rounded-3xl bg-embun p-6"><p className="font-display text-5xl font-black text-langit-dark"><CountUp to={angka(SITE.stat.event)} suffix="+" /></p><p className="mt-1 text-sm text-laut/75">event telah kami selenggarakan</p></div></Reveal>
          </div>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {UNGGULAN.map((u, i) => (
            <Reveal key={u.judul} delay={i * 100}>
              <div className="group h-full rounded-3xl bg-awan p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-langit/10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-embun text-langit transition group-hover:bg-langit group-hover:text-white"><Icon name={u.ikon} /></span>
                <h3 className="mt-4 text-lg font-black">{u.judul}</h3>
                <p className="mt-2 text-sm leading-relaxed text-laut/75">{u.isi}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap py-8">
        <div className="flex items-end justify-between gap-4">
          <Reveal><h2 className="h2">Program yang sering dipilih</h2></Reveal>
          <Link href="/program" className="hidden min-h-[44px] items-center text-sm font-bold text-langit hover:underline sm:flex">Semua program</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sorotan.map((x, i) => <Reveal key={x.slug} delay={(i % 3) * 90}><ProgramCard program={x} /></Reveal>)}
        </div>
      </section>

      <Alur />

      <section className="py-16">
        <div className="wrap"><Reveal><h2 className="h2">Lembaga yang sudah bersama kami</h2></Reveal></div>
        <div className="mt-8"><LogoMarquee mitra={mitra} /></div>
      </section>

      <Testimoni TULISAN={testi.tulisan} VIDEO={testi.video} />
      <Faq maks={kuota.maks} min={kuota.min} />

      <section className="wrap pb-8">
        <Reveal>
          <div className="rounded-3xl bg-langit p-8 text-center text-white sm:p-12">
            <h2 className="h2">Siap merencanakan kegiatan?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/85">Susun rencana kunjungan, ajukan booking, lalu admin menghubungi lewat WhatsApp.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Magnetic><Link href="/booking" className="btn bg-white text-langit-dark hover:bg-embun">Ajukan booking</Link></Magnetic>
              <Magnetic><a href={waLink("Halo Agung Edukasi, saya ingin konsultasi program.")} className="btn border-2 border-white/60 text-white hover:bg-white/10">Konsultasi via WhatsApp</a></Magnetic>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
