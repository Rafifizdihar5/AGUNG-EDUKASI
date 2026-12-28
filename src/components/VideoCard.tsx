"use client";
import { useState } from "react";
import type { VideoTesti } from "@/lib/testimoni";
import { driveThumb, driveVideo } from "@/lib/drive";

export default function VideoCard({ v }: { v: VideoTesti }) {
  const [main, setMain] = useState(false);
  const src = v.tipe === "youtube" ? `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`
    : v.tipe === "drive" ? driveVideo(v.id) : v.id;
  const poster = v.tipe === "drive" ? `url(${driveThumb(v.id, 800)}), ` : "";
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-laut">
        {main ? (
          v.tipe === "mp4"
            ? <video src={src} controls autoPlay playsInline className="h-full w-full" />
            : <iframe src={src} title={v.judul} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="h-full w-full border-0" />
        ) : (
          <button onClick={() => setMain(true)} aria-label={`Putar video: ${v.judul}`}
            className="group absolute inset-0 grid place-items-center"
            style={{ backgroundImage: `${poster}linear-gradient(135deg,#1E6BFF,#0B2A55)`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-2xl text-langit shadow-lg transition-transform group-hover:scale-110">▶</span>
          </button>
        )}
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${v.jenis === "testimoni" ? "bg-white text-langit-dark" : "bg-laut/80 text-white"}`}>
          {v.jenis === "testimoni" ? "Testimoni" : "Recap"}
        </span>
      </div>
      <figcaption className="mt-3 text-sm"><span className="font-bold">{v.judul}</span><span className="block text-laut/60">{v.lembaga}</span></figcaption>
    </figure>
  );
}
