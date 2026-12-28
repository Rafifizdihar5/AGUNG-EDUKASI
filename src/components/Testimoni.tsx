import type { Tulisan, VideoTesti } from "@/lib/testimoni";
import VideoCard from "./VideoCard";
import Reveal from "./Reveal";
import { SITE } from "@/lib/site";

export default function Testimoni({ TULISAN, VIDEO, penuh = false }: { TULISAN: Tulisan[]; VIDEO: VideoTesti[]; penuh?: boolean }) {
  if (TULISAN.length === 0 && VIDEO.length === 0) return penuh ? <section className="wrap py-12"><h1 className="text-3xl font-semibold sm:text-5xl">Testimoni</h1><p className="mt-4 text-sub">Cerita dari sekolah dan komunitas akan ditampilkan di sini.</p></section> : null;
  return (
    <section className="wrap py-8">
      {penuh ? <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Cerita dari sekolah, komunitas, dan mitra</h1> : <Reveal><h2 className="h2">Cerita dari sekolah, komunitas, dan mitra</h2></Reveal>}

      {TULISAN.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-semibold">Kata mereka</h3>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {TULISAN.map((t) => (
              <blockquote key={t.nama + t.lembaga} className="rounded-2xl border border-laut/10 p-6">
                <p className="leading-relaxed">“{t.isi}”</p>
                <footer className="mt-4 text-sm"><span className="font-semibold">{t.nama}</span><span className="block text-mute">{t.lembaga}</span></footer>
              </blockquote>
            ))}
          </div>
        </>
      )}

      {VIDEO.length > 0 && (
        <>
          <h3 className="mt-10 text-lg font-semibold">Cerita dalam video</h3>
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {VIDEO.map((v) => <VideoCard key={v.id} v={v} />)}
          </div>
        </>
      )}
      {VIDEO.length > 0 && <p className="mt-6 text-sm text-sub">
        Sebagian video berupa recap kegiatan. Untuk dokumentasi yang lebih lengkap, lihat{" "}
        <a href={SITE.igUrl} className="font-semibold text-langit hover:underline" target="_blank" rel="noopener noreferrer">Instagram @{SITE.ig}</a>.
      </p>}
    </section>
  );
}
