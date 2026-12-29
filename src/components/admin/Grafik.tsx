import type { Irisan } from "@/lib/statistik";

const ribuan = (n: number) => new Intl.NumberFormat("id-ID").format(n);
const R = 44, C = 2 * Math.PI * R;

/** Grafik lingkaran (donat). Angka selalu tampil di legenda, jadi tidak bergantung pada warna saja. */
export function Donut({ judul, data, pusat, keterangan, kosong = "Belum ada data" }: { judul: string; data: Irisan[]; pusat: string; keterangan: string; kosong?: string }) {
  const total = data.reduce((a, d) => a + d.nilai, 0);
  const aktif = data.filter((d) => d.nilai > 0);
  const ringkas = total ? `${judul}: ${data.filter((d) => d.nilai > 0).map((d) => `${d.label} ${d.nilai} (${Math.round((d.nilai / total) * 100)}%)`).join(", ")}` : `${judul}: ${kosong}`;
  let offset = 0;
  return (
    <section className="rounded-3xl bg-white p-6" aria-label={judul}>
      <h2 className="font-display text-lg font-black">{judul}</h2>
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row lg:flex-col">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 120 120" role="img" aria-label={ringkas} className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={R} fill="none" stroke="#EEF3FB" strokeWidth="16" />
            {aktif.map((d) => {
              const len = (d.nilai / total) * C; const gap = aktif.length > 1 ? 1.5 : 0;
              const el = <circle key={d.kunci} className="donut-seg" cx="60" cy="60" r={R} fill="none" stroke={d.warna} strokeWidth="16" strokeDasharray={`${Math.max(len - gap, 0.5)} ${C}`} strokeDashoffset={-offset}
                style={{ animation: "donut 1s var(--ease-out) backwards" }} />;
              offset += len; return el;
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div><p className="font-display text-3xl font-black leading-none">{total ? pusat : "-"}</p><p className="mt-1 text-[11px] font-semibold text-laut/55">{total ? keterangan : kosong}</p></div>
          </div>
        </div>
        <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
          {data.map((d) => (
            <li key={d.kunci} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2"><i aria-hidden className="h-3 w-3 shrink-0 rounded-sm" style={{ background: d.warna }} /><span className="truncate">{d.label}</span></span>
              <span className="shrink-0 font-bold">{d.nilai}<span className="ml-1 text-xs font-semibold text-laut/50">{total ? `${Math.round((d.nilai / total) * 100)}%` : ""}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const NAMA_BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export function KolomBulanan({ data }: { data: { bulan: string; n: number; pax: number }[] }) {
  const maks = Math.max(1, ...data.map((d) => d.pax));
  return (
    <section className="rounded-3xl bg-white p-6" aria-label="Peserta per bulan">
      <h2 className="font-display text-lg font-black">Peserta per bulan</h2>
      <p className="text-sm text-laut/60">Booking Deal yang masih aktif, menurut bulan kegiatan.</p>
      {data.length === 0 ? <p className="mt-6 text-sm text-laut/60">Belum ada booking Deal.</p> : (
        <div className="mt-4 overflow-x-auto">
          <ul className="flex min-w-[20rem] items-end gap-3" role="img" aria-label={`Peserta per bulan: ${data.map((d) => `${NAMA_BLN[Number(d.bulan.slice(5)) - 1]} ${d.bulan.slice(0, 4)} ${d.pax} peserta`).join(", ")}`}>
            {data.map((d) => (
              <li key={d.bulan} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-sm font-black">{ribuan(d.pax)}</span>
                <span className="flex h-36 w-full items-end rounded-xl bg-awan">
                  <span className="kolom-isi block w-full origin-bottom rounded-xl bg-langit" style={{ height: `${Math.max((d.pax / maks) * 100, 4)}%`, animation: "tumbuh .9s var(--ease-out) backwards" }} />
                </span>
                <span className="text-xs font-semibold text-laut/70">{NAMA_BLN[Number(d.bulan.slice(5)) - 1]} {d.bulan.slice(2, 4)}</span>
                <span className="text-[11px] text-laut/50">{d.n} booking</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function BarProgram({ data }: { data: { nama: string; pax: number }[] }) {
  const maks = Math.max(1, ...data.map((d) => d.pax));
  return (
    <section className="rounded-3xl bg-white p-6" aria-label="Program terlaris">
      <h2 className="font-display text-lg font-black">Program terlaris</h2>
      <p className="text-sm text-laut/60">Berdasarkan jumlah peserta.</p>
      {data.length === 0 ? <p className="mt-6 text-sm text-laut/60">Belum ada data.</p> : (
        <ol className="mt-4 space-y-3">
          {data.map((d, i) => (
            <li key={d.nama}>
              <div className="flex justify-between gap-3 text-sm"><span className="truncate font-semibold">{i + 1}. {d.nama}</span><span className="shrink-0 font-black">{ribuan(d.pax)}</span></div>
              <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-awan"><span className="bar-isi block h-full origin-left rounded-full bg-langit" style={{ width: `${(d.pax / maks) * 100}%`, animation: "lebar .9s var(--ease-out) backwards", animationDelay: `${i * 70}ms` }} /></span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export interface HariKuotaAdmin { tanggal: string; terpakai: number; maks: number; status: string }
export function StripKuota({ data }: { data: HariKuotaAdmin[] }) {
  return (
    <section className="rounded-3xl bg-white p-6" aria-label="Keterisian kuota 14 hari ke depan">
      <h2 className="font-display text-lg font-black">Keterisian kuota 14 hari ke depan</h2>
      <p className="text-sm text-laut/60">Peserta booking Deal dibanding kapasitas harian. Tekan tanggal untuk membuka kalender.</p>
      {data.length === 0 ? <p className="mt-4 text-sm text-laut/60">Data kuota belum tersedia.</p> : (
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {data.map((h) => {
            const p = h.maks ? Math.min(100, Math.round((h.terpakai / h.maks) * 100)) : 0;
            const tutup = h.status !== "tersedia";
            const warna = tutup ? "bg-red-100 text-red-700" : p >= 80 ? "bg-amber-100 text-amber-800" : p > 0 ? "bg-embun text-langit-dark" : "bg-awan text-laut/60";
            const d = new Date(h.tanggal + "T00:00:00Z");
            return (
              <li key={h.tanggal}>
                <a href={`/admin/kalender?bulan=${h.tanggal.slice(0, 7)}&tgl=${h.tanggal}`} aria-label={`${h.tanggal}: ${h.terpakai} dari ${h.maks} peserta${tutup ? (h.status === "full" ? ", ditandai penuh" : ", ditutup") : ""}`}
                  className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl px-1 py-2 text-center transition hover:-translate-y-0.5 hover:shadow-md ${warna}`}>
                  <span className="text-[11px] font-semibold opacity-70">{new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" }).format(d)}</span>
                  <span className="text-lg font-black leading-tight">{d.getUTCDate()}</span>
                  <span className="text-[11px] font-bold">{tutup ? (h.status === "full" ? "Penuh" : "Tutup") : `${p}%`}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
