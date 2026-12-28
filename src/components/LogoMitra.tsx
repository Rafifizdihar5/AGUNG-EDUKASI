import type { MitraView } from "@/lib/konten";

function Grup({ judul, jenis, mitra }: { judul: string; jenis: "instansi" | "sekolah"; mitra: MitraView[] }) {
  const daftar = mitra.filter((m) => m.jenis === jenis);
  return (
    <div>
      <h3 className="text-lg font-extrabold">{judul}</h3>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {daftar.map((m) => (
          <li key={m.nama + m.logo} className="flex flex-col items-center rounded-2xl border border-laut/10 bg-white p-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.logo} alt={`Logo ${m.nama}`} loading="lazy" className="h-16 w-full object-contain" />
            <span className="mt-3 text-xs font-semibold text-laut/75">{m.nama}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LogoMitra({ mitra }: { mitra: MitraView[] }) {
  return (
    <div className="space-y-10">
      <Grup judul="Instansi mitra" jenis="instansi" mitra={mitra} />
      <Grup judul="Sekolah dan lembaga yang pernah bersama kami" jenis="sekolah" mitra={mitra} />
    </div>
  );
}
