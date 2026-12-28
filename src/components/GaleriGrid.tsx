"use client";
import { useEffect, useRef, useState } from "react";
import type { GaleriView } from "@/lib/konten";
import { driveThumb } from "@/lib/drive";
import { embedSrc } from "@/lib/cms";
import Icon from "./Icon";

const poster = (g: GaleriView) => g.jenis === "foto" ? g.fotoUrl : g.videoTipe === "youtube" ? `https://img.youtube.com/vi/${g.videoId}/hqdefault.jpg` : g.videoTipe === "drive" ? driveThumb(g.videoId!, 600) : undefined;

export default function GaleriGrid({ item }: { item: GaleriView[] }) {
  const [filter, setFilter] = useState<"semua" | "foto" | "video">("semua");
  const [buka, setBuka] = useState<number | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const tampil = item.filter((g) => filter === "semua" || g.jenis === filter);
  const aktif = buka !== null ? tampil[buka] : undefined;

  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (aktif && !d.open) d.showModal(); if (!aktif && d.open) d.close();
    document.documentElement.style.overflow = aktif ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [aktif]);
  const geser = (n: number) => setBuka((i) => (i === null ? i : (i + n + tampil.length) % tampil.length));
  const chip = (a: boolean) => `min-h-[44px] rounded-full border-2 px-4 text-sm font-bold transition active:scale-95 ${a ? "border-langit bg-langit text-white" : "border-laut/15 bg-white hover:border-langit hover:text-langit"}`;

  if (item.length === 0) return <p className="mt-8 rounded-3xl border-2 border-dashed border-laut/20 p-10 text-center text-laut/60">Dokumentasi kegiatan akan tampil di sini. Sementara itu, lihat cuplikannya di <a className="font-bold text-langit underline" href="https://www.instagram.com/agungeducation/">Instagram @Agungeducation</a>.</p>;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter jenis">
        {(["semua", "foto", "video"] as const).map((f) => <button key={f} aria-pressed={filter === f} onClick={() => { setFilter(f); setBuka(null); }} className={chip(filter === f)}>{f === "semua" ? "Semua" : f === "foto" ? "Foto" : "Video"}</button>)}
      </div>
      <div key={filter} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tampil.map((g, i) => (
          <button key={g.id} onClick={() => setBuka(i)} aria-label={`Buka ${g.jenis}: ${g.judul}`} className="rise group relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-langit to-laut text-left" style={{ "--d": `${Math.min(i, 8) * 50}ms` } as React.CSSProperties}>
            {poster(g) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={poster(g)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-laut/70 via-transparent to-transparent" />
            {g.jenis === "video" && <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-xl text-langit shadow-lg transition group-hover:scale-110">▶</span>}
            <span className="absolute inset-x-0 bottom-0 p-4 text-sm font-bold text-white">{g.judul}</span>
          </button>
        ))}
      </div>

      <dialog ref={ref} className="modal w-[min(60rem,calc(100%-1rem))]" aria-label={aktif?.judul ?? "Pratinjau galeri"} onClose={() => setBuka(null)} onClick={(e) => { if (e.target === e.currentTarget) setBuka(null); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") geser(1); if (e.key === "ArrowLeft") geser(-1); }}>
        {aktif && (
          <div className="sheet relative overflow-hidden rounded-3xl bg-white shadow-2xl">
            <button onClick={() => setBuka(null)} aria-label="Tutup" className="icon-btn absolute right-3 top-3 z-10 bg-white/90 hover:bg-white"><Icon name="x" /></button>
            <div className="grid max-h-[75dvh] place-items-center bg-laut">
              {aktif.jenis === "foto" ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={aktif.fotoUrl} alt={aktif.judul} className="max-h-[75dvh] w-full object-contain" />
                : aktif.videoTipe === "mp4" ? <video src={aktif.videoId} controls autoPlay playsInline className="max-h-[75dvh] w-full" />
                : <iframe src={embedSrc(aktif.videoTipe!, aktif.videoId!)} title={aktif.judul} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="aspect-video w-full border-0" />}
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <div><p className="font-bold">{aktif.judul}</p>{aktif.keterangan && <p className="text-sm text-laut/65">{aktif.keterangan}</p>}</div>
              {tampil.length > 1 && <div className="flex shrink-0 gap-2"><button onClick={() => geser(-1)} aria-label="Sebelumnya" className="icon-btn border border-laut/15 hover:border-langit"><Icon name="chevron" className="h-5 w-5 rotate-90" /></button><button onClick={() => geser(1)} aria-label="Berikutnya" className="icon-btn border border-laut/15 hover:border-langit"><Icon name="chevron" className="h-5 w-5 -rotate-90" /></button></div>}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
