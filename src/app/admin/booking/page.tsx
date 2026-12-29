import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { rupiah } from "@/lib/site";
import { tanggalPanjang } from "@/lib/booking";
import { setujuiBooking, tolakBooking, ubahPembayaran } from "../actions";

const TAB = [["antrean", "pending", "Antrean permintaan"], ["deal", "deal", "Booking Deal"], ["ditolak", "ditolak", "Ditolak"]] as const;
const BAYAR: Record<string, string> = { belum_bayar: "Belum bayar", dp: "DP", lunas: "Lunas", dibatalkan: "Dibatalkan" };
const WARNA: Record<string, string> = { belum_bayar: "bg-laut/10 text-laut/70", dp: "bg-amber-100 text-amber-800", lunas: "bg-emerald-100 text-emerald-800", dibatalkan: "bg-red-100 text-red-700" };

export default async function Booking({ searchParams }: { searchParams: { tab?: string; q?: string; ok?: string; error?: string } }) {
  const tab = TAB.find((t) => t[0] === searchParams.tab) ?? TAB[0];
  const q = (searchParams.q ?? "").replace(/[,()%*\\]/g, "").trim().slice(0, 60);
  const sb = createClient();

  let kueri = sb.from("bookings").select("*, booking_programs(slug,nama,harga,pax)").eq("status", tab[1]);
  if (q) kueri = kueri.or(`kode.ilike.%${q}%,lembaga.ilike.%${q}%`);
  kueri = tab[1] === "pending" ? kueri.order("created_at", { ascending: true }) : kueri.order("tanggal", { ascending: true });
  const [{ data }, ...hitung] = await Promise.all([kueri.limit(100), ...TAB.map((t) => sb.from("bookings").select("*", { count: "exact", head: true }).eq("status", t[1]))]);
  const rows = (data ?? []) as any[];
  const ids = rows.map((r) => r.id);
  const { data: log } = ids.length ? await sb.from("payment_log").select("*").in("booking_id", ids).order("created_at", { ascending: false }) : { data: [] as any[] };
  const balik = `/admin/booking?tab=${tab[0]}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <div>
      <h1 className="text-2xl font-black">Booking</h1>
      {searchParams.ok && <p role="status" className="mt-4 rounded-xl bg-embun p-3 text-sm font-semibold">{searchParams.ok}</p>}
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{searchParams.error}</p>}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Status booking" className="flex flex-wrap gap-2">
          {TAB.map((t, i) => (
            <Link key={t[0]} href={`/admin/booking?tab=${t[0]}`} aria-current={t[0] === tab[0] ? "page" : undefined}
              className={`min-h-[44px] rounded-full px-4 py-2.5 text-sm font-bold ${t[0] === tab[0] ? "bg-langit text-white" : "bg-white hover:text-langit"}`}>{t[2]} ({hitung[i].count ?? 0})</Link>
          ))}
        </nav>
        <form className="flex gap-2" role="search"><input type="hidden" name="tab" value={tab[0]} />
          <input name="q" defaultValue={q} placeholder="Cari kode atau lembaga" aria-label="Cari kode atau nama lembaga" className="min-h-[44px] rounded-xl border border-laut/20 bg-white px-3 text-sm" />
          <button className="btn-primary !min-h-[44px] !py-2">Cari</button>
        </form>
      </div>

      {rows.length === 0 ? <p className="mt-6 rounded-3xl bg-white p-8 text-center text-sm text-laut/65">Tidak ada data{q ? " yang cocok dengan pencarian" : " di tab ini"}.</p> : (
        <ul className="mt-6 space-y-4">
          {rows.map((b) => {
            const wa = `https://wa.me/${b.wa}?text=${encodeURIComponent(`Halo ${b.pic}, kami dari Agung Edukasi terkait pengajuan booking ${b.lembaga} tanggal ${tanggalPanjang(b.tanggal)}${b.kode ? ` (kode ${b.kode})` : ""}.`)}`;
            const riwayat = (log ?? []).filter((l: any) => l.booking_id === b.id);
            return (
              <li key={b.id} className="rounded-3xl bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-black">{b.lembaga}</p>
                    <p className="text-sm text-laut/70">{tanggalPanjang(b.tanggal)} · total {b.pax} pax · {b.jenjang}</p>
                    {b.kode && <p className="mt-1 inline-block rounded-full bg-embun px-3 py-0.5 text-xs font-black text-langit-dark">{b.kode}</p>}
                  </div>
                  {b.status === "deal" && <span className={`rounded-full px-3 py-1 text-xs font-bold ${WARNA[b.pembayaran]}`}>{BAYAR[b.pembayaran]}</span>}
                </div>
                <ul className="mt-3 space-y-1 text-sm">{b.booking_programs.map((p: any) => <li key={p.slug} className="flex flex-wrap justify-between gap-2 rounded-xl bg-awan px-3 py-2"><span className="font-semibold">{p.nama}</span><span className="text-laut/70">{p.pax ?? b.pax} pax × {rupiah(p.harga)} = <strong>{rupiah((p.pax ?? b.pax) * p.harga)}</strong></span></li>)}</ul>
                <p className="mt-1 text-sm"><span className="text-laut/60">PIC: </span>{b.pic} · <a href={wa} className="font-bold text-langit hover:underline" target="_blank" rel="noopener noreferrer">{b.wa}</a>{b.email ? ` · ${b.email}` : ""}</p>
                <p className="mt-1 text-sm text-laut/70">{b.alamat}</p>
                {b.catatan && <p className="mt-1 text-sm text-laut/70">Catatan: {b.catatan}</p>}

                {b.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <form action={setujuiBooking}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="balik" value={balik} /><button className="btn-primary !min-h-[44px] !py-2">Setujui</button></form>
                    <form action={tolakBooking}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="balik" value={balik} /><button className="btn-ghost !min-h-[44px] !py-2 hover:!border-red-500 hover:!text-red-600">Tolak</button></form>
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost !min-h-[44px] !py-2">Hubungi PIC</a>
                  </div>
                )}
                {b.status === "deal" && (
                  <>
                    <form action={ubahPembayaran} className="mt-4 flex flex-wrap items-end gap-3">
                      <input type="hidden" name="id" value={b.id} /><input type="hidden" name="balik" value={balik} />
                      <label className="text-xs font-semibold">Status pembayaran
                        <select name="status" defaultValue={b.pembayaran} className="mt-1 block min-h-[44px] rounded-xl border border-laut/20 bg-white px-3 text-sm font-normal">{Object.entries(BAYAR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                      </label>
                      <label className="min-w-[12rem] flex-1 text-xs font-semibold">Catatan nominal DP / pelunasan (opsional)
                        <input name="catatan" defaultValue={b.catatan_bayar ?? ""} className="mt-1 block min-h-[44px] w-full rounded-xl border border-laut/20 bg-white px-3 text-sm font-normal" />
                      </label>
                      <button className="btn-primary !min-h-[44px] !py-2">Simpan</button>
                    </form>
                    <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold text-langit">Riwayat pembayaran ({riwayat.length})</summary>
                      <ul className="mt-2 space-y-1 text-laut/70">{riwayat.map((l: any) => <li key={l.id}>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(l.created_at))}: <strong>{BAYAR[l.status]}</strong>{l.catatan ? `, ${l.catatan}` : ""}</li>)}</ul>
                    </details>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
