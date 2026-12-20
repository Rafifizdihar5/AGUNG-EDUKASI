import type { Metadata } from "next";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Ajukan Booking", description: "Ajukan booking program edukasi Agung Edukasi. Pembayaran dikoordinasikan lewat WhatsApp setelah jadwal disetujui." };

export default function Booking() {
  return (
    <div className="wrap max-w-2xl py-16 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Ajukan booking</h1>
      <p className="mt-4 text-laut/75">Formulir booking dan kalender ketersediaan sedang disiapkan (Tahap 3). Sementara itu, kamu bisa langsung memesan lewat WhatsApp.</p>
      <a href={waLink("Halo Agung Edukasi, saya ingin mengajukan booking. Nama lembaga: ... Program: ... Tanggal: ... Jumlah peserta: ...")} className="btn-primary mt-8">Booking via WhatsApp</a>
    </div>
  );
}
