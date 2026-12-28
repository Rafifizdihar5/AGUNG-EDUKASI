"use client";
import { useMemo, useState } from "react";
import { KATEGORI_META, type Program } from "@/lib/programs";
import ProgramCard from "./ProgramCard";

const uniq = (a: string[]) => Array.from(new Set(a));

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-laut/20 bg-white px-3 font-normal transition focus:border-langit">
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
  const kategori = uniq(programs.map((x) => x.kategori));
  const hitung = (k: string) => programs.filter((x) => x.kategori === k).length;
  const chip = (aktif: boolean) => `min-h-[44px] rounded-full border-2 px-4 text-sm font-bold transition duration-200 active:scale-95 ${aktif ? "border-langit bg-langit text-white shadow-md shadow-langit/25" : "border-laut/15 bg-white hover:border-langit hover:text-langit"}`;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
        <button onClick={() => setKat("")} aria-pressed={!kat} className={chip(!kat)}>Semua ({programs.length})</button>
        {kategori.map((k) => <button key={k} onClick={() => setKat(kat === k ? "" : k)} aria-pressed={kat === k} className={chip(kat === k)}>{KATEGORI_META[k as keyof typeof KATEGORI_META]?.pendek ?? k} ({hitung(k)})</button>)}
      </div>
      <div className="mt-4 grid gap-4 rounded-3xl bg-awan p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm font-semibold sm:col-span-2">
          Cari nama program
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Contoh: Robotic" className="mt-1 min-h-[44px] w-full rounded-xl border border-laut/20 bg-white px-3 font-normal transition focus:border-langit" />
        </label>
        <Select label="Lokasi" value={lok} onChange={setLok} options={uniq(programs.map((x) => x.lokasi))} />
        <Select label="Jenis aktivitas" value={jenis} onChange={setJenis} options={uniq(programs.map((x) => x.jenis))} />
      </div>
      <p className="mt-6 text-sm text-laut/70" aria-live="polite">{hasil.length} program ditemukan</p>
      {hasil.length === 0 ? (
        <div className="mt-4 rounded-3xl border-2 border-dashed border-laut/20 p-10 text-center">
          <p className="font-bold">Tidak ada program yang cocok.</p>
          <p className="mt-1 text-sm text-laut/70">Ubah kata kunci atau reset filter untuk melihat semua program.</p>
          <button onClick={reset} className="btn-primary mt-5">Reset filter</button>
        </div>
      ) : (
        <div key={`${q}|${kat}|${lok}|${jenis}`} className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hasil.map((x, i) => <div key={x.slug} className="rise" style={{ "--d": `${Math.min(i, 9) * 55}ms` } as React.CSSProperties}><ProgramCard program={x} /></div>)}
        </div>
      )}
    </div>
  );
}
