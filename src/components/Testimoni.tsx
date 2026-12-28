import type { Tulisan, VideoTesti } from "@/lib/testimoni";
import VideoCard from "./VideoCard";
import Reveal from "./Reveal";
import { SITE } from "@/lib/site";

export default function Testimoni({ TULISAN, VIDEO, penuh = false }: { TULISAN: Tulisan[]; VIDEO: VideoTesti[]; penuh?: boolean }) {
  return (
    <section className="wrap py-8">
      {penuh ? <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Cerita dari sekolah, komunitas, dan mitra</h1> : <Reveal><h2 className="h2">Cerita dari sekolah, komunitas, dan mitra</h2></Reveal>}

      <h3 className="mt-8 text-lg font-extrabold">Kata mereka</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-3">
        {TULISAN.length === 0
          ? [1, 2, 3].map((n) => <div key={n} className="rounded-3xl border-2 border-dashed border-laut/20 p-6 text-sm text-laut/60">Testimoni tertulis akan tampil di sini setelah dikirim.</div>)
          : TULISAN.map((t) => (
              <blockquote key={t.nama + t.lembaga} className="rounded-3xl bg-awan p-6">
                <p className="leading-relaxed">“{t.isi}”</p>
                <footer className="mt-4 text-sm"><span className="font-bold">{t.nama}</span><span className="block text-laut/60">{t.lembaga}</span></footer>
              </blockquote>
            ))}
      </div>

      <h3 className="mt-10 text-lg font-extrabold">Cerita dalam video</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        {VIDEO.length === 0
          ? [1, 2].map((n) => <div key={n} className="grid aspect-video place-items-center rounded-3xl border-2 border-dashed border-laut/20 text-sm text-laut/60">Video testimoni akan tampil di sini.</div>)
          : VIDEO.map((v, i) => <Reveal key={v.id} delay={(i % 2) * 100}><VideoCard v={v} /></Reveal>)}
      </div>
      <p className="mt-6 text-sm text-laut/75">
        Sebagian video berupa recap kegiatan. Untuk dokumentasi yang lebih lengkap, lihat{" "}
        <a href={SITE.igUrl} className="font-bold text-langit hover:underline" target="_blank" rel="noopener noreferrer">Instagram @{SITE.ig}</a>.
      </p>
    </section>
  );
}
