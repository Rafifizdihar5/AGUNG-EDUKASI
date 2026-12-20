"use client";
import { useState } from "react";
import type { VideoTesti } from "@/lib/testimoni";

export default function VideoCard({ v }: { v: VideoTesti }) {
  const [main, setMain] = useState(false);
  const src = v.tipe === "youtube" ? `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`
    : v.tipe === "drive" ? `https://drive.google.com/file/d/${v.id}/preview` : v.id;
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-laut">
        {main ? (
          v.tipe === "mp4"
            ? <video src={src} controls autoPlay playsInline className="h-full w-full" />
            : <iframe src={src} title={v.judul} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="h-full w-full border-0" />
        ) : (
          <button onClick={() => setMain(true)} aria-label={`Putar video: ${v.judul}`} className="group absolute inset-0 grid place-items-center bg-gradient-to-br from-langit to-laut">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-2xl text-langit transition-transform group-hover:scale-110">▶</span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-sm"><span className="font-bold">{v.judul}</span><span className="block text-laut/60">{v.lembaga}</span></figcaption>
    </figure>
  );
}
