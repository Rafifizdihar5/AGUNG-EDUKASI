import type { Metadata } from "next";
import RencanaBooking from "@/components/RencanaBooking";

export const metadata: Metadata = { title: "Ajukan Booking", description: "Ajukan booking program edukasi Agung Edukasi. Pembayaran dikoordinasikan lewat WhatsApp setelah jadwal disetujui." };

export default function Booking({ searchParams }: { searchParams: { program?: string } }) {
  const awal = (searchParams.program ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return (
    <div className="wrap max-w-2xl py-16 text-center">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Ajukan booking</h1>
      <p className="mt-4 text-laut/75">Formulir booking dan kalender ketersediaan sedang disiapkan (Tahap 3). Sementara itu, kirim rencanamu lewat WhatsApp. Pengajuan belum final sebelum disetujui admin.</p>
      <RencanaBooking awal={awal} />
    </div>
  );
}
