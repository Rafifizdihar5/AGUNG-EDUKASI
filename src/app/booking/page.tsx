import type { Metadata } from "next";
import FormBooking from "@/components/FormBooking";

export const metadata: Metadata = { title: "Ajukan Booking", description: "Ajukan booking program edukasi Agung Edukasi: pilih program, cek tanggal yang tersedia, lalu kirim permintaan. Pembayaran dikoordinasikan lewat WhatsApp setelah jadwal disetujui." };

export default function Booking({ searchParams }: { searchParams: { program?: string } }) {
  const awal = (searchParams.program ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return (
    <div className="wrap py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Ajukan booking</h1>
      <p className="mt-3 max-w-2xl text-laut/75">Tiga langkah singkat. Pengajuan masuk ke antrean admin dan baru final setelah disetujui lewat WhatsApp.</p>
      <div className="mt-8"><FormBooking awal={awal} /></div>
    </div>
  );
}
