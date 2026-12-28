import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { hariIniWIB, tambahHari } from "@/lib/booking";
import { hitungStatistik, type BarisBooking, type Periode } from "@/lib/statistik";
import { SITE } from "@/lib/site";
import { BarProgram, Donut, KolomBulanan, StripKuota, type HariKuotaAdmin } from "@/components/admin/Grafik";

export const dynamic = "force-dynamic";
const ribuan = (n: number) => new Intl.NumberFormat("id-ID").format(n);
const PERIODE: [Periode, string][] = [["semua", "Semua waktu"], ["tahun", "Tahun ini"], ["bulan", "Bulan ini"]];

export default async function Ringkasan({ searchParams }: { searchParams: { periode?: string } }) {
  const periode = (PERIODE.find(([k]) => k === searchParams.periode)?.[0] ?? "semua") as Periode;
  const hariIni = hariIniWIB();
  const sb = createClient();
  const [{ count: total }, { count: terbit }, { data }, kuota] = await Promise.all([
    sb.from("programs").select("*", { count: "exact", head: true }),
    sb.from("programs").select("*", { count: "exact", head: true }).eq("published", true),
    sb.from("bookings").select("tanggal,pax,status,pembayaran,jenjang,booking_programs(nama,pax)").limit(5000),
    sb.rpc("kuota_kalender", { dari: hariIni, sampai: tambahHari(hariIni, 13) }),
  ]);
  const s = hitungStatistik((data ?? []) as BarisBooking[], periode, hariIni);
  const hariKuota: HariKuotaAdmin[] = ((kuota.data ?? []) as { tanggal: string; terpakai: number; status: string; maks: number }[]).map((r) => ({ tanggal: r.tanggal, terpakai: r.terpakai, status: r.status, maks: r.maks }));

  const kartu: [string, string, string, string][] = [
    [String(s.antre), "menunggu persetujuan", "/admin/booking?tab=antrean", "text-amber-600"],
    [String(s.deal), "booking Deal", "/admin/booking?tab=deal", "text-langit"],
    [ribuan(s.totalPax), "peserta (Deal aktif)", "/admin/booking?tab=deal", "text-langit"],
    [`${terbit ?? 0}/${total ?? 0}`, "program tampil", "/admin/program", "text-langit"],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Ringkasan</h1>
        <nav aria-label="Periode" className="flex gap-1.5 rounded-full bg-white p-1">
          {PERIODE.map(([k, l]) => <Link key={k} href={`/admin?periode=${k}`} aria-current={k === periode ? "page" : undefined} className={`min-h-[40px] rounded-full px-4 py-2 text-sm font-bold transition ${k === periode ? "bg-langit text-white" : "text-laut/70 hover:text-langit"}`}>{l}</Link>)}
        </nav>
      </div>
      <p className="mt-1 text-sm text-laut/60">Periode mengikuti tanggal kegiatan. Booking Deal berstatus Dibatalkan tidak dihitung sebagai peserta.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kartu.map(([n, l, h, w]) => <Link key={l} href={h} className="rounded-3xl bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg"><p className={`font-display text-4xl font-black ${w}`}>{n}</p><p className="mt-1 text-sm text-laut/70">{l}</p></Link>)}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Donut judul="Status pengajuan" data={s.status} pusat={String(s.total)} keterangan="pengajuan" />
        <Donut judul="Status pembayaran" data={s.bayar} pusat={String(s.deal)} keterangan="booking Deal" kosong="Belum ada Deal" />
        <Donut judul="Jenjang pemesan" data={s.jenjang} pusat={String(s.aktif)} keterangan="Deal aktif" kosong="Belum ada Deal" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[3fr_2fr]">
        <KolomBulanan data={s.perBulan} />
        <BarProgram data={s.programTop} />
      </div>
      <div className="mt-4"><StripKuota data={hariKuota} /></div>

      <section className="mt-4 rounded-3xl bg-white p-6" aria-labelledby="h-ekspor">
        <h2 id="h-ekspor" className="font-display text-lg font-black">Rekap booking</h2>
        <p className="mt-1 text-sm text-laut/65">Spreadsheet terhubung langsung ke website dan diperbarui otomatis tiap 1 menit, lengkap dengan kolom TEAM 1 sampai 3. Tidak perlu unduh atau unggah ulang.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={SITE.rekapSheetUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Buka Google Sheets</a>
          <a href="/admin/ekspor?format=csv" className="btn-ghost">Unduh CSV (Deal)</a>
          <a href="/admin/ekspor?format=csv&status=semua" className="btn-ghost">CSV semua status</a>
        </div>
      </section>
    </div>
  );
}
