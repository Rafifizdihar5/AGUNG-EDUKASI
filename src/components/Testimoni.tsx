import { TULISAN, VIDEO } from "@/lib/testimoni";
import VideoCard from "./VideoCard";

export default function Testimoni() {
  return (
    <section className="wrap py-8">
      <h2 className="h2">Cerita dari sekolah, komunitas, dan mitra</h2>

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
          : VIDEO.map((v) => <VideoCard key={v.id} v={v} />)}
      </div>
    </section>
  );
}
