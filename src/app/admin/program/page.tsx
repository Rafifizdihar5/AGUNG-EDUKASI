import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { rupiah } from "@/lib/site";
import { hapusProgram, imporAwal, ubahTerbit } from "../actions";

const OK: Record<string, string> = { tersimpan: "Program tersimpan.", dihapus: "Program dihapus.", diimpor: "Data awal 17 program berhasil diimpor." };

export default async function DaftarProgram({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const { data } = await createClient().from("programs").select("id,slug,nama,kategori,harga,published,urutan").order("urutan").order("nama");
  const rows = data ?? [];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Program</h1>
        <Link href="/admin/program/baru" className="btn-primary">Tambah program</Link>
      </div>
      {searchParams.ok && <p role="status" className="mt-4 rounded-xl bg-embun p-3 text-sm">{OK[searchParams.ok]}</p>}
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p>}

      {rows.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white p-8 text-center">
          <p className="font-semibold">Belum ada program di database.</p>
          <p className="mt-1 text-sm text-sub">Impor 17 program awal dari PRD, lalu ubah sesuai kebutuhan.</p>
          <form action={imporAwal}><button className="btn-primary mt-5">Impor 17 program awal</button></form>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-laut/10 text-xs text-mute"><tr><th className="p-4">Program</th><th>Kategori</th><th>Harga</th><th>Status</th><th className="pr-4 text-right">Aksi</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-laut/5 last:border-0">
                  <td className="p-4 font-semibold">{r.nama}<span className="block text-xs font-normal text-mute">/program/{r.slug}</span></td>
                  <td>{r.kategori}</td>
                  <td>{rupiah(r.harga)}</td>
                  <td>
                    <form action={ubahTerbit}>
                      <input type="hidden" name="id" value={r.id} /><input type="hidden" name="ke" value={r.published ? "0" : "1"} />
                      <button className={`rounded-md px-2 py-1 text-xs font-semibold ${r.published ? "bg-embun text-langit-dark" : "bg-laut/10 text-mute"}`}>{r.published ? "Tampil" : "Disembunyikan"}</button>
                    </form>
                  </td>
                  <td className="pr-4">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/program/${r.id}`} className="font-semibold text-langit hover:underline">Ubah</Link>
                      <form action={hapusProgram}><input type="hidden" name="id" value={r.id} /><button className="font-semibold text-red-600 hover:underline">Hapus</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
