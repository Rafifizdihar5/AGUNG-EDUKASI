import type { Metadata } from "next";
import ProgramCatalog from "@/components/ProgramCatalog";
import { KATEGORI_LIST } from "@/lib/programs";
import { getPrograms } from "@/lib/data";

export const metadata: Metadata = {
  title: "Katalog Program Edukasi",
  description: "17 program edukasi luar kelas di Malang Raya: peternakan, kereta api, teknologi digital, dan kunjungan sejarah. Terbuka untuk PAUD hingga mahasiswa dan umum.",
};

export const revalidate = 60;

export default async function Program({ searchParams }: { searchParams: { kategori?: string } }) {
  const awal = KATEGORI_LIST.find((k) => k === searchParams.kategori) ?? "";
  return (
    <div className="wrap py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Katalog program edukasi</h1>
      <p className="mt-3 max-w-2xl text-laut/75">Semua program terbuka untuk PAUD/KB/TK sampai mahasiswa, serta umum, komunitas, dan perusahaan. Harga per peserta.</p>
      <div className="mt-8"><ProgramCatalog programs={await getPrograms()} awalKategori={awal} /></div>
    </div>
  );
}
