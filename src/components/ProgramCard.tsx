import Link from "next/link";
import type { Program } from "@/lib/programs";
import { rupiah } from "@/lib/site";
import ProgramCover from "./ProgramCover";

export default function ProgramCard({ program: x }: { program: Program }) {
  return (
    <Link href={`/program/${x.slug}`} className="group relative block overflow-hidden rounded-3xl border border-laut/10 bg-white transition-shadow hover:shadow-xl hover:shadow-langit/15">
      <ProgramCover program={x} className="h-44" />
      {/* garis sobekan tiket */}
      <div className="relative">
        <span aria-hidden className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-white ring-1 ring-laut/10" />
        <span aria-hidden className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white ring-1 ring-laut/10" />
        <div className="border-t-2 border-dashed border-laut/15" />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-extrabold leading-snug group-hover:text-langit">{x.nama}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-laut/70">{x.ringkas}</p>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-xs text-laut/60">mulai dari</p>
            <p className="text-xl font-extrabold">{rupiah(x.harga)}<span className="text-xs font-semibold text-laut/60"> /pax</span></p>
          </div>
          <span className="rounded-full bg-embun px-3 py-1 text-xs font-bold text-langit-dark">{x.durasi}</span>
        </div>
      </div>
    </Link>
  );
}
