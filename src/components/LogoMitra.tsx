import { MITRA } from "@/lib/mitra";
import { driveThumb } from "@/lib/drive";

function Grup({ judul, jenis }: { judul: string; jenis: "instansi" | "sekolah" }) {
  const daftar = MITRA.filter((m) => m.jenis === jenis);
  return (
    <div>
      <h3 className="text-lg font-extrabold">{judul}</h3>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {daftar.map((m) => (
          <li key={m.driveId} className="flex flex-col items-center rounded-2xl border border-laut/10 bg-white p-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={driveThumb(m.driveId)} alt={`Logo ${m.nama}`} loading="lazy" className="h-16 w-full object-contain" />
            <span className="mt-3 text-xs font-semibold text-laut/75">{m.nama}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LogoMitra() {
  return (
    <div className="space-y-10">
      <Grup judul="Instansi mitra" jenis="instansi" />
      <Grup judul="Sekolah dan lembaga yang pernah bersama kami" jenis="sekolah" />
    </div>
  );
}
