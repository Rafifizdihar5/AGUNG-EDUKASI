"use client";
import Link from "next/link";
import type { Program } from "@/lib/programs";
import { rupiah } from "@/lib/site";
import ProgramCover from "./ProgramCover";
import Tilt from "./Tilt";
import Icon from "./Icon";
import { useApp } from "./AppProvider";

export default function ProgramCard({ program: x }: { program: Program }) {
  const { inPlan, toggle, bukaDetail } = useApp();
  const ada = inPlan(x.slug);
  return (
    <Tilt className="rounded-3xl hover:shadow-2xl hover:shadow-langit/20">
      <article className="relative overflow-hidden rounded-3xl border border-laut/10 bg-white">
        <ProgramCover program={x} className="h-44" />
        <div className="absolute right-3 top-3 z-10 flex gap-2">
          <button onClick={() => bukaDetail(x.slug)} aria-label={`Lihat cepat ${x.nama}`} className="icon-btn bg-white/90 text-laut shadow hover:bg-white hover:text-langit"><Icon name="eye" className="h-5 w-5" /></button>
          <button onClick={() => toggle(x.slug)} aria-pressed={ada} aria-label={ada ? `Hapus ${x.nama} dari rencana` : `Tambah ${x.nama} ke rencana`}
            className={`icon-btn shadow ${ada ? "bg-langit text-white" : "bg-white/90 text-laut hover:bg-white hover:text-langit"}`}><Icon name={ada ? "check" : "plus"} className="h-5 w-5" /></button>
        </div>
        <div className="relative">
          <span aria-hidden className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-white ring-1 ring-laut/10" />
          <span aria-hidden className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white ring-1 ring-laut/10" />
          <div className="border-t-2 border-dashed border-laut/15" />
        </div>
        <div className="p-5">
          <h3 className="text-lg font-black leading-snug">
            <Link href={`/program/${x.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-langit">{x.nama}</Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-laut/70">{x.ringkas}</p>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-laut/60">mulai dari</p>
              <p className="font-display text-xl font-black">{rupiah(x.harga)}<span className="text-xs font-semibold text-laut/60"> /pax</span></p>
            </div>
            <span className="rounded-full bg-embun px-3 py-1 text-xs font-bold text-langit-dark">{x.durasi}</span>
          </div>
        </div>
      </article>
    </Tilt>
  );
}
