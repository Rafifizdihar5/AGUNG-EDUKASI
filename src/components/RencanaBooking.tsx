"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useApp } from "./AppProvider";
import Icon from "./Icon";
import { rupiah, waLink } from "@/lib/site";

export default function RencanaBooking({ awal }: { awal: string[] }) {
  const { plan, remove, tambahBanyak } = useApp();
  useEffect(() => { if (awal.length) tambahBanyak(awal); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const nama = plan.map((p) => p.nama).join(", ");
  const pesan = `Halo Agung Edukasi, saya ingin mengajukan booking.\nNama lembaga: ...\nProgram: ${nama || "..."}\nTanggal: ...\nJumlah peserta: ...`;
  return (
    <div className="mx-auto mt-8 max-w-xl text-left">
      <h2 className="text-lg font-black">Program yang kamu pilih</h2>
      {plan.length === 0 ? (
        <p className="mt-3 rounded-2xl border-2 border-dashed border-laut/20 p-5 text-sm text-laut/65">Belum ada program. <Link href="/program" className="font-bold text-langit hover:underline">Pilih program dulu</Link>, atau langsung tanyakan lewat WhatsApp.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {plan.map((p) => (
            <li key={p.slug} className="rise flex items-center justify-between gap-3 rounded-2xl bg-awan p-4">
              <span><span className="block font-bold">{p.nama}</span><span className="text-sm text-laut/65">{rupiah(p.harga)} /pax · {p.durasi}</span></span>
              <button onClick={() => remove(p.slug)} aria-label={`Hapus ${p.nama}`} className="icon-btn text-laut/60 hover:bg-white hover:text-red-600"><Icon name="x" className="h-5 w-5" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 text-center"><a href={waLink(pesan)} className="btn-primary">Booking via WhatsApp</a></div>
    </div>
  );
}
