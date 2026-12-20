"use client";
import { useMemo, useState } from "react";
import type { Program } from "@/lib/programs";
import ProgramCard from "./ProgramCard";

const uniq = (a: string[]) => Array.from(new Set(a));

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-laut/20 bg-white px-3 py-2.5 font-normal">
        <option value="">Semua</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

export default function ProgramCatalog({ programs, awalKategori = "" }: { programs: Program[]; awalKategori?: string }) {
  const [q, setQ] = useState(""); const [kat, setKat] = useState(awalKategori); const [lok, setLok] = useState(""); const [jenis, setJenis] = useState("");
  const hasil = useMemo(() => programs.filter((x) =>
    (!kat || x.kategori === kat) && (!lok || x.lokasi === lok) && (!jenis || x.jenis === jenis) &&
    x.nama.toLowerCase().includes(q.trim().toLowerCase())), [programs, q, kat, lok, jenis]);
  const reset = () => { setQ(""); setKat(""); setLok(""); setJenis(""); };

  return (
    <div>
      <div className="grid gap-4 rounded-3xl bg-awan p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm font-semibold sm:col-span-2 lg:col-span-4">
          Cari nama program
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Contoh: Robotic" className="mt-1 w-full rounded-xl border border-laut/20 bg-white px-3 py-2.5 font-normal" />
        </label>
        <Select label="Kategori" value={kat} onChange={setKat} options={uniq(programs.map((x) => x.kategori))} />
        <Select label="Lokasi" value={lok} onChange={setLok} options={uniq(programs.map((x) => x.lokasi))} />
        <Select label="Jenis aktivitas" value={jenis} onChange={setJenis} options={uniq(programs.map((x) => x.jenis))} />
        <div className="flex items-end"><button onClick={reset} className="btn-ghost w-full">Reset filter</button></div>
      </div>
      <p className="mt-6 text-sm text-laut/70" aria-live="polite">{hasil.length} program ditemukan</p>
      {hasil.length === 0 ? (
        <div className="mt-4 rounded-3xl border-2 border-dashed border-laut/20 p-10 text-center">
          <p className="font-bold">Tidak ada program yang cocok.</p>
          <p className="mt-1 text-sm text-laut/70">Ubah kata kunci atau reset filter untuk melihat semua program.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{hasil.map((x) => <ProgramCard key={x.slug} program={x} />)}</div>
      )}
    </div>
  );
}
