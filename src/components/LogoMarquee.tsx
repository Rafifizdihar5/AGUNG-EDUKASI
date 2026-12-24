import { MITRA, type Mitra } from "@/lib/mitra";
import { driveImg } from "@/lib/drive";

function Baris({ daftar, balik, durasi }: { daftar: Mitra[]; balik?: boolean; durasi: string }) {
  const item = (m: Mitra, dup: boolean) => (
    <li key={m.driveId + dup} aria-hidden={dup || undefined} className="flex h-24 w-44 shrink-0 flex-col items-center justify-center rounded-2xl border border-laut/10 bg-white p-3 text-center transition hover:-translate-y-1 hover:shadow-lg hover:shadow-langit/15">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={driveImg(m.driveId, 300)} alt={dup ? "" : `Logo ${m.nama}`} loading="lazy" className="h-12 w-full object-contain" />
      <span className="mt-1.5 line-clamp-1 text-xs font-semibold text-laut/65">{m.nama}</span>
    </li>
  );
  return (
    <div className={`marquee ${balik ? "rev" : ""}`} style={{ "--dur": durasi } as React.CSSProperties}>
      <ul className="marquee-track">{daftar.map((m) => item(m, false))}{daftar.map((m) => item(m, true))}</ul>
    </div>
  );
}

export default function LogoMarquee() {
  return (
    <div className="space-y-4">
      <Baris daftar={MITRA.filter((m) => m.jenis === "instansi")} durasi="38s" />
      <Baris daftar={MITRA.filter((m) => m.jenis === "sekolah")} balik durasi="32s" />
    </div>
  );
}
