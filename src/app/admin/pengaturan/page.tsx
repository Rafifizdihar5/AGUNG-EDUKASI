import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { KUOTA_MAKS, hariIniWIB, tanggalPanjang } from "@/lib/booking";
import { aturKuotaGlobal, aturKuotaTanggal } from "../actions";

export const dynamic = "force-dynamic";
const input = "mt-1 min-h-[48px] w-full rounded-xl border-2 border-laut/15 bg-white px-3 font-normal focus:border-langit";
const ribuan = (n: number) => new Intl.NumberFormat("id-ID").format(n);

export default async function Pengaturan({ searchParams }: { searchParams: { ok?: string; error?: string; tgl?: string } }) {
  const sb = createClient();
  const [km, kn, aturan] = await Promise.all([
    sb.rpc("kuota_maks"), sb.rpc("kuota_min"),
    sb.from("aturan_kuota").select("*").gte("tanggal", hariIniWIB()).order("tanggal"),
  ]);
  const maks = typeof km.data === "number" ? km.data : KUOTA_MAKS;
  const min = typeof kn.data === "number" ? kn.data : 1;
  const rows = (aturan.data ?? []) as { tanggal: string; maks: number | null; min: number | null; catatan: string | null }[];
  const tglAwal = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.tgl ?? "") ? searchParams.tgl! : "";
  const edit = rows.find((r) => r.tanggal === tglAwal);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Batas peserta</h1>
      <p className="mt-1 text-sm text-mute">Maksimal adalah kapasitas peserta dalam satu hari. Minimal adalah jumlah peserta terkecil yang boleh diajukan dalam satu pengajuan (total semua program).</p>
      {searchParams.ok && <p role="status" className="mt-4 rounded-xl bg-embun p-3 text-sm font-semibold">{searchParams.ok}</p>}
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{searchParams.error}</p>}

      <section className="mt-6 rounded-2xl bg-white p-6" aria-labelledby="h-umum">
        <h2 id="h-umum" className="font-display text-lg font-semibold">Batas umum</h2>
        <p className="text-sm text-mute">Berlaku untuk semua tanggal yang tidak punya aturan khusus. Saat ini: maksimal <strong>{ribuan(maks)}</strong>, minimal <strong>{ribuan(min)}</strong>.</p>
        <form action={aturKuotaGlobal} className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="balik" value="/admin/pengaturan" />
          <label className="block text-sm font-semibold">Maksimal peserta per hari<input name="maks" type="number" min={1} max={100000} required defaultValue={maks} className={input} /></label>
          <label className="block text-sm font-semibold">Minimal peserta per pengajuan<input name="min" type="number" min={1} required defaultValue={min} className={input} /></label>
          <button className="btn-primary">Simpan</button>
        </form>
      </section>

      <section className="mt-6 rounded-2xl bg-white p-6" aria-labelledby="h-tgl">
        <h2 id="h-tgl" className="font-display text-lg font-semibold">Aturan khusus tanggal</h2>
        <p className="text-sm text-mute">Untuk tanggal tertentu, misalnya kapasitas lokasi terbatas. Kosongkan salah satu kolom untuk memakai batas umum. Kosongkan keduanya untuk menghapus aturan.</p>
        <form action={aturKuotaTanggal} className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="balik" value="/admin/pengaturan" />
          <label className="block text-sm font-semibold sm:col-span-2">Tanggal<input name="tanggal" type="date" min={hariIniWIB()} required defaultValue={tglAwal} className={input} /></label>
          <label className="block text-sm font-semibold">Maksimal peserta<input name="maks" type="number" min={1} max={100000} defaultValue={edit?.maks ?? ""} placeholder={`Umum: ${ribuan(maks)}`} className={input} /></label>
          <label className="block text-sm font-semibold">Minimal peserta<input name="min" type="number" min={1} defaultValue={edit?.min ?? ""} placeholder={`Umum: ${ribuan(min)}`} className={input} /></label>
          <label className="block text-sm font-semibold sm:col-span-2">Catatan internal (opsional)<input name="catatan" defaultValue={edit?.catatan ?? ""} className={input} /></label>
          <div className="sm:col-span-2"><button className="btn-primary">Simpan aturan tanggal</button></div>
        </form>
        <p className="mt-4 rounded-xl bg-awan p-3 text-xs text-mute">Menurunkan batas maksimal di bawah jumlah booking Deal yang sudah ada tidak membatalkan booking tersebut. Pengajuan baru dan persetujuan berikutnya yang akan dibatasi.</p>

        <h3 className="mt-6 text-sm font-semibold">Aturan yang akan datang</h3>
        {rows.length === 0 ? <p className="mt-2 text-sm text-mute">Belum ada aturan khusus.</p> : (
          <ul className="mt-2 divide-y divide-laut/10 text-sm">
            {rows.map((r) => (
              <li key={r.tanggal} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span><span className="font-semibold">{tanggalPanjang(r.tanggal)}</span><span className="block text-mute">Maksimal {r.maks !== null ? ribuan(r.maks) : `umum (${ribuan(maks)})`}, minimal {r.min !== null ? ribuan(r.min) : `umum (${ribuan(min)})`}{r.catatan ? ` · ${r.catatan}` : ""}</span></span>
                <span className="flex gap-3">
                  <Link href={`/admin/pengaturan?tgl=${r.tanggal}`} className="font-semibold text-langit hover:underline">Ubah</Link>
                  <form action={aturKuotaTanggal}><input type="hidden" name="balik" value="/admin/pengaturan" /><input type="hidden" name="tanggal" value={r.tanggal} /><button className="font-semibold text-red-600 hover:underline">Hapus</button></form>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
