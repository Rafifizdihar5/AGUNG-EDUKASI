import Link from "next/link";
import { KATEGORI_LIST, KATEGORI_META } from "@/lib/programs";
import Icon from "./Icon";

/** Satu tiket kunjungan yang berfungsi: tiap baris membuka katalog pada kategori itu. */
export default function HeroTiket({ jumlah }: { jumlah: Record<string, number> }) {
  return (
    <section aria-labelledby="h-tiket" className="rise relative rounded-2xl border border-laut/10 bg-white" style={{ "--d": "240ms" } as React.CSSProperties}>
      <div className="p-6 pb-5">
        <p className="text-sm text-mute">Tiket kunjungan</p>
        <h2 id="h-tiket" className="mt-1 font-display text-xl font-semibold">Pilih jenis kunjungan</h2>
      </div>
      <div aria-hidden className="relative">
        <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-laut/10 bg-awan" />
        <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-laut/10 bg-awan" />
        <div className="border-t border-dashed border-laut/20" />
      </div>
      <ul className="divide-y divide-laut/10 px-2 py-2">
        {KATEGORI_LIST.map((k) => (
          <li key={k}>
            <Link href={`/program?kategori=${encodeURIComponent(k)}`} className="group flex min-h-[56px] items-center gap-3 rounded-lg px-4 py-3 transition-colors hover:bg-awan">
              <i aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: KATEGORI_META[k].titik }} />
              <span className="flex-1 font-medium">{k}</span>
              <span className="text-sm text-mute">{jumlah[k] ?? 0} program</span>
              <Icon name="chevron" className="h-4 w-4 -rotate-90 text-mute transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="border-t border-laut/10 px-6 py-4 text-sm text-mute">Pembayaran dikoordinasikan lewat WhatsApp setelah jadwal disetujui admin.</p>
    </section>
  );
}
