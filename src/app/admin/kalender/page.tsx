import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { KUOTA_MAKS as KUOTA_CADANGAN, NAMA_BULAN, hariIniWIB, tanggalPanjang } from "@/lib/booking";
import { aturTanggal } from "../actions";

const pad = (n: number) => String(n).padStart(2, "0");

export default async function Kalender({ searchParams }: { searchParams: { bulan?: string; tgl?: string; ok?: string; error?: string } }) {
  const hariIni = hariIniWIB();
  const bulan = /^\d{4}-(0[1-9]|1[0-2])$/.test(searchParams.bulan ?? "") ? searchParams.bulan! : hariIni.slice(0, 7);
  const [y, m] = bulan.split("-").map(Number);
  const jumlah = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const sb = createClient();
  const { data } = await sb.rpc("kuota_kalender", { dari: `${bulan}-01`, sampai: `${bulan}-${pad(jumlah)}` });
  const km = await sb.rpc("kuota_maks");
  const KUOTA_MAKS = typeof km.data === "number" ? km.data : KUOTA_CADANGAN;
  const peta = new Map<string, { terpakai: number; status: string; maks: number; min: number }>((data ?? []).map((r: any) => [r.tanggal, r]));
  const tgl = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.tgl ?? "") && searchParams.tgl!.startsWith(bulan) ? searchParams.tgl! : "";

  let hariItu: any[] = [], aturan: any = null;
  if (tgl) {
    const [b, r] = await Promise.all([
      sb.from("bookings").select("id,kode,status,lembaga,pax,pembayaran,booking_programs(nama)").eq("tanggal", tgl).neq("status", "ditolak").order("created_at"),
      sb.from("date_rules").select("*").eq("tanggal", tgl).maybeSingle(),
    ]);
    hariItu = (b.data ?? []) as any[]; aturan = r.data;
  }
  const geser = (n: number) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); return `/admin/kalender?bulan=${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Kalender dan kuota</h1>
      {searchParams.ok && <p role="status" className="mt-4 rounded-xl bg-embun p-3 text-sm font-semibold">{searchParams.ok}</p>}
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{searchParams.error}</p>}
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="rounded-2xl bg-white p-5">
          <div className="flex items-center justify-between"><Link href={geser(-1)} className="btn-ghost !min-h-[44px] !py-2">Sebelumnya</Link><p className="font-display text-lg font-semibold">{NAMA_BULAN[m - 1]} {y}</p><Link href={geser(1)} className="btn-ghost !min-h-[44px] !py-2">Berikutnya</Link></div>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-mute">{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((h) => <span key={h}>{h}</span>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: offset }, (_, i) => <span key={i} />)}
            {Array.from({ length: jumlah }, (_, i) => {
              const d = `${bulan}-${pad(i + 1)}`; const h = peta.get(d); const tutup = h && h.status !== "tersedia";
              const penuh = !!h && h.terpakai >= (h.maks ?? KUOTA_MAKS);
              return (
                <Link key={d} href={`/admin/kalender?bulan=${bulan}&tgl=${d}`} aria-label={`${tanggalPanjang(d)}, terpakai ${h?.terpakai ?? 0} dari ${h?.maks ?? KUOTA_MAKS}${tutup ? ", " + (h!.status === "full" ? "ditandai penuh" : "ditutup") : ""}`}
                  className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl text-sm font-semibold transition ${d === tgl ? "bg-langit text-white" : tutup ? "bg-red-100 text-red-700 hover:bg-red-200" : penuh ? "bg-amber-100 text-amber-800" : (h?.terpakai ?? 0) > 0 ? "bg-embun hover:bg-langit hover:text-white" : "bg-awan hover:bg-embun"} ${d === hariIni ? "ring-2 ring-laut/40" : ""}`}>
                  {i + 1}<span className="text-[10px] font-semibold opacity-70">{tutup ? (h!.status === "full" ? "Penuh" : "Tutup") : `${h?.terpakai ?? 0}/${h?.maks ?? KUOTA_MAKS}`}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="h-fit rounded-2xl bg-white p-5" aria-live="polite">
          {!tgl ? <p className="text-sm text-mute">Pilih tanggal di kalender untuk melihat booking dan mengatur ketersediaan.</p> : (
            <>
              <h2 className="font-display text-lg font-semibold">{tanggalPanjang(tgl)}</h2>
              <p className="text-sm text-mute">Terpakai {peta.get(tgl)?.terpakai ?? 0} dari {peta.get(tgl)?.maks ?? KUOTA_MAKS} pax (booking Deal). Minimal per pengajuan: {peta.get(tgl)?.min ?? 1}. <Link href={`/admin/pengaturan?tgl=${tgl}`} className="font-semibold text-langit hover:underline">Ubah batas tanggal ini</Link></p>
              <form action={aturTanggal} className="mt-4 space-y-3">
                <input type="hidden" name="tanggal" value={tgl} /><input type="hidden" name="balik" value={`/admin/kalender?bulan=${bulan}&tgl=${tgl}`} />
                <label className="block text-sm font-semibold">Status tanggal
                  <select name="status" defaultValue={aturan?.status ?? "tersedia"} className="mt-1 block min-h-[44px] w-full rounded-xl border border-laut/20 bg-white px-3 font-normal">
                    <option value="tersedia">Tersedia</option><option value="full">Penuh (FULL)</option><option value="unavailable">Tutup (UNAVAILABLE)</option>
                  </select>
                </label>
                <label className="block text-sm font-semibold">Catatan internal (opsional)<input name="catatan" defaultValue={aturan?.catatan ?? ""} className="mt-1 block min-h-[44px] w-full rounded-xl border border-laut/20 bg-white px-3 font-normal" /></label>
                <button className="btn-primary w-full">Simpan</button>
              </form>
              <h3 className="mt-6 text-sm font-semibold">Booking di tanggal ini</h3>
              {hariItu.length === 0 ? <p className="mt-2 text-sm text-mute">Belum ada.</p> : (
                <ul className="mt-2 space-y-2 text-sm">{hariItu.map((b) => <li key={b.id} className="rounded-xl bg-awan p-3"><span className="font-semibold">{b.lembaga}</span> · {b.pax} pax<span className="block text-xs text-mute">{b.status === "deal" ? `${b.kode} · ${b.pembayaran}` : "Menunggu persetujuan"}</span></li>)}</ul>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
