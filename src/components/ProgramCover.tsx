import { fotoProgram, type Program } from "@/lib/programs";

/** Foto kegiatan. Tanpa foto, tidak menampilkan apa pun (tidak ada kotak warna pengganti). */
export default function ProgramCover({ program: x, className = "" }: { program: Program; className?: string }) {
  const foto = fotoProgram(x);
  if (!foto) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={foto} alt={`Kegiatan ${x.nama}`} loading="lazy" className={`w-full object-cover ${className}`} />;
}
