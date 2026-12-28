"use client";
import Link from "next/link";
import { KATEGORI_META, type Program } from "@/lib/programs";
import { rupiah } from "@/lib/site";
import ProgramCover from "./ProgramCover";
import Icon from "./Icon";
import { useApp } from "./AppProvider";

/** Pemisah bergaya sobekan tiket: tanda khas yang sama dipakai di hero dan ringkasan booking. */
export function Sobekan() {
  return (
    <div aria-hidden className="relative">
      <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-laut/10 bg-white" />
      <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-laut/10 bg-white" />
      <div className="border-t border-dashed border-laut/20" />
    </div>
  );
}

export default function ProgramCard({ program: x }: { program: Program }) {
  const { inPlan, toggle, bukaDetail } = useApp();
  const ada = inPlan(x.slug);
  const meta = KATEGORI_META[x.kategori];
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-laut/10 bg-white transition-colors duration-200 hover:border-langit/40">
      <ProgramCover program={x} className="aspect-[3/2]" />
      <div className="flex-1 p-5">
        <p className="flex items-center gap-2 text-sm text-mute"><i aria-hidden className="h-2 w-2 rounded-full" style={{ background: meta.titik }} />{meta.pendek}</p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug">
          <Link href={`/program/${x.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-langit-dark">{x.nama}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-sub">{x.ringkas}</p>
        <p className="mt-3 text-sm text-mute">{x.durasi} di {x.lokasi}</p>
      </div>
      <Sobekan />
      <div className="relative z-10 flex items-center justify-between gap-3 px-5 py-3">
        <p className="font-display text-lg font-semibold">{rupiah(x.harga)}<span className="text-sm font-normal text-mute"> /pax</span></p>
        <div className="flex gap-1">
          <button onClick={() => bukaDetail(x.slug)} aria-label={`Lihat cepat ${x.nama}`} className="icon-btn text-sub hover:bg-awan hover:text-langit-dark"><Icon name="eye" className="h-5 w-5" /></button>
          <button onClick={() => toggle(x.slug)} aria-pressed={ada} aria-label={ada ? `Hapus ${x.nama} dari rencana` : `Tambah ${x.nama} ke rencana`}
            className={`icon-btn ${ada ? "bg-langit text-white" : "text-sub hover:bg-awan hover:text-langit-dark"}`}><Icon name={ada ? "check" : "plus"} className="h-5 w-5" /></button>
        </div>
      </div>
    </article>
  );
}
