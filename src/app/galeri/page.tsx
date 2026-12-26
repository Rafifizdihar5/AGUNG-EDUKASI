import type { Metadata } from "next";
import GaleriGrid from "@/components/GaleriGrid";
import { getGaleri } from "@/lib/konten";

export const revalidate = 60;
export const metadata: Metadata = { title: "Galeri Kegiatan", description: "Foto dan video dokumentasi outing class dan edukasi luar kelas Agung Edukasi bersama sekolah, komunitas, dan mitra." };

export default async function Galeri() {
  return (
    <div className="wrap py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Galeri kegiatan</h1>
      <p className="mt-3 max-w-2xl text-laut/75">Cuplikan keseruan belajar di luar kelas bersama sekolah, komunitas, dan mitra kami.</p>
      <div className="mt-8"><GaleriGrid item={await getGaleri()} /></div>
    </div>
  );
}
