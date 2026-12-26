import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NAMA_BULAN } from "@/lib/booking";

const BAYAR: Record<string, string> = { belum_bayar: "Belum bayar", dp: "DP", lunas: "Lunas", dibatalkan: "Dibatalkan" };
const ribuan = (n: number) => new Intl.NumberFormat("id-ID").format(n);

export default async function Ringkasan() {
  const sb = createClient();
  const [{ count: total }, { count: terbit }, { data }] = await Promise.all([
    sb.from("programs").select("*", { count: "exact", head: true }),
    sb.from("programs").select("*", { count: "exact", head: true }).eq("published", true),
    sb.from("bookings").select("tanggal,pax,status,pembayaran"),
  ]);
  const b = (data ?? []) as { tanggal: string; pax: number; status: string; pembayaran: string }[];
  const antre = b.filter((x) => x.status === "pending").length;
  const deal = b.filter((x) => x.status === "deal");
  const aktif = deal.filter((x) => x.pembayaran !== "dibatalkan");
  const perBulan = new Map<string, { n: number; pax: number }>();
  for (const x of aktif) { const k = x.tanggal.slice(0, 7); const c = perBulan.get(k) ?? { n: 0, pax: 0 }; c.n++; c.pax += x.pax; perBulan.set(k, c); }
  const bulan = Array.from(perBulan.entries()).sort().slice(-8);
  const maks = Math.max(1, ...bulan.map(([, c]) => c.pax));
  const bayar = Object.entries(BAYAR).map(([k, v]) => [v, deal.filter((x) => x.pembayaran === k).length] as const);

  return (
    <div>
      <h1 className="text-2xl font-black">Ringkasan</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/booking?tab=antrean" className="rounded-3xl bg-white p-6 transition hover:shadow-lg"><p className="text-3xl font-black text-langit">{antre}</p><p className="text-sm text-laut/70">permintaan menunggu persetujuan</p></Link>
        <Link href="/admin/booking?tab=deal" className="rounded-3xl bg-white p-6 transition hover:shadow-lg"><p className="text-3xl font-black text-langit">{deal.length}</p><p className="text-sm text-laut/70">booking Deal</p></Link>
        <div className="rounded-3xl bg-white p-6"><p className="text-3xl font-black text-langit">{ribuan(aktif.reduce((a, x) => a + x.pax, 0))}</p><p className="text-sm text-laut/70">total peserta (Deal aktif)</p></div>
        <Link href="/admin/program" className="rounded-3xl bg-white p-6 transition hover:shadow-lg"><p className="text-3xl font-black text-langit">{terbit ?? 0}<span className="text-lg text-laut/50">/{total ?? 0}</span></p><p className="text-sm text-laut/70">program tampil di website</p></Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-3xl bg-white p-6" aria-labelledby="h-bulan">
          <h2 id="h-bulan" className="font-display text-lg font-black">Peserta per bulan (booking Deal)</h2>
          {bulan.length === 0 ? <p className="mt-3 text-sm text-laut/60">Belum ada booking Deal.</p> : (
            <ul className="mt-4 space-y-3">
              {bulan.map(([k, c]) => (
                <li key={k} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-sm">
                  <span className="font-semibold">{NAMA_BULAN[Number(k.slice(5)) - 1]} {k.slice(0, 4)}</span>
                  <span className="h-3 overflow-hidden rounded-full bg-awan"><span className="block h-full rounded-full bg-langit" style={{ width: `${(c.pax / maks) * 100}%` }} /></span>
                  <span className="text-right"><strong>{ribuan(c.pax)}</strong> pax <span className="text-laut/50">· {c.n} booking</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-3xl bg-white p-6" aria-labelledby="h-bayar">
          <h2 id="h-bayar" className="font-display text-lg font-black">Status pembayaran</h2>
          <ul className="mt-4 space-y-2 text-sm">{bayar.map(([k, n]) => <li key={k} className="flex justify-between rounded-xl bg-awan px-3 py-2"><span>{k}</span><strong>{n}</strong></li>)}</ul>
        </section>
      </div>

      <section className="mt-6 rounded-3xl bg-white p-6" aria-labelledby="h-ekspor">
        <h2 id="h-ekspor" className="font-display text-lg font-black">Ekspor rekap booking</h2>
        <p className="mt-1 text-sm text-laut/65">Kolom: kode, tanggal, lembaga, PIC, WhatsApp, program, peserta, dan status bayar. File Excel juga memuat lembar rekap bulanan.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/admin/ekspor?format=xlsx" className="btn-primary">Unduh Excel (Deal)</a>
          <a href="/admin/ekspor?format=csv" className="btn-ghost">Unduh CSV (Deal)</a>
          <a href="/admin/ekspor?format=xlsx&status=semua" className="btn-ghost">Excel semua status</a>
        </div>
      </section>
    </div>
  );
}
