import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import LogoMitra from "@/components/LogoMitra";
import { getMitra, getTeks } from "@/lib/konten";

export const metadata: Metadata = { title: "Tentang Kami", description: "Agung Edukasi adalah fasilitator outing class dan edukasi luar kelas di Malang Raya, dipercaya lebih dari 100 lembaga dan telah menyelenggarakan 100+ event." };

export const revalidate = 60;

export default async function Tentang() {
  const [{ visi, misi }, mitra] = await Promise.all([getTeks(), getMitra()]);
  return (
    <div className="wrap max-w-3xl py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Tentang Agung Edukasi</h1>
      <p className="mt-5 text-lg leading-relaxed text-laut/80">
        Agung Edukasi adalah program edukasi dan event organizer yang memfasilitasi outing class serta kegiatan belajar di luar kelas. Kami berbasis di Singosari, Kabupaten Malang, dan melayani Malang Raya. Untuk permintaan di luar wilayah, silakan konsultasi lewat WhatsApp.
      </p>
      <div className="mt-8 grid grid-cols-3 gap-3 text-center">
        {[[SITE.stat.lembaga, "lembaga klien"], [SITE.stat.event, "event diselenggarakan"], [SITE.stat.program, "program edukasi"]].map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-awan p-4"><p className="text-2xl font-extrabold text-langit">{n}</p><p className="text-sm text-laut/70">{l}</p></div>
        ))}
      </div>

      <h2 className="mt-12 text-xl font-extrabold">Visi</h2>
      <p className="mt-3 rounded-3xl bg-laut p-7 text-xl font-extrabold leading-snug text-white sm:text-2xl">
        {visi}
      </p>

      <h2 className="mt-10 text-xl font-extrabold">Misi</h2>
      <ol className="mt-4 space-y-3">
        {misi.map((m, i) => (
          <li key={i} className="flex gap-4 rounded-2xl bg-awan p-5">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-langit text-sm font-extrabold text-white">{i + 1}</span>
            <span className="leading-relaxed">{m}</span>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-xl font-extrabold">Rekam jejak dan mitra</h2>
      <p className="mt-3 text-laut/80">Lebih dari {SITE.stat.event} event sudah kami selenggarakan untuk {SITE.stat.lembaga} lembaga.</p>
      <div className="mt-8"><LogoMitra mitra={mitra} /></div>
    </div>
  );
}
