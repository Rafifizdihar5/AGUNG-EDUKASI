import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CMS, type Field } from "@/lib/cms";
import { hapusKonten, imporKonten, simpanKonten, ubahTampilKonten } from "../../actions";

export const dynamic = "force-dynamic";
const input = "mt-1 w-full rounded-xl border-2 border-laut/15 bg-white px-3 py-2.5 font-normal focus:border-langit";

function Kolom({ f, row }: { f: Field; row: Record<string, any> | null }) {
  const nilai = row ? row[f.name] : f.awal;
  const label = <>{f.label}{(f.wajib) && <span className="text-red-600" aria-hidden> *</span>}</>;
  const bantuan = f.bantuan && <span className="mt-1 block text-xs font-normal text-mute">{f.bantuan}</span>;
  if (f.tipe === "checkbox") return <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name={f.name} defaultChecked={row ? !!row[f.name] : f.awal === "1"} className="h-4 w-4" />{f.label}</label>;
  if (f.tipe === "select") return <label className="block text-sm font-semibold">{label}<select name={f.name} defaultValue={nilai ?? f.opsi![0]} className={input}>{f.opsi!.map((o) => <option key={o} value={o}>{o}</option>)}</select>{bantuan}</label>;
  if (f.tipe === "textarea") return <label className="block text-sm font-semibold">{label}<textarea name={f.name} rows={f.baris ?? 3} defaultValue={nilai ?? ""} className={input} />{bantuan}</label>;
  if (f.tipe === "file") {
    const url = row?.[f.kolomUrl!];
    return <label className="block text-sm font-semibold">{label}<input type="file" name={f.name} accept="image/jpeg,image/png,image/webp" className={input} />{bantuan}{url && <span className="mt-1 block text-xs font-normal">Saat ini: <a href={url} target="_blank" rel="noopener noreferrer" className="text-langit underline">lihat</a>. Unggah baru untuk mengganti.</span>}</label>;
  }
  const tipe = f.tipe === "number" ? "number" : f.tipe === "date" ? "date" : f.tipe === "video" ? "url" : "text";
  const awal = f.tipe === "date" && !row ? new Date().toISOString().slice(0, 10) : nilai ?? "";
  return <label className="block text-sm font-semibold">{label}<input type={tipe} name={f.name} defaultValue={awal} className={input} />{bantuan}</label>;
}

export default async function Kelola({ params, searchParams }: { params: { jenis: string }; searchParams: { edit?: string; baru?: string; ok?: string; error?: string } }) {
  const j = CMS[params.jenis]; if (!j) notFound();
  const sb = createClient();
  let kueri = sb.from(j.tabel).select("*");
  for (const u of j.urut) kueri = kueri.order(u.kolom, { ascending: u.naik });
  const { data } = await kueri.limit(300);
  const rows = (data ?? []) as Record<string, any>[];
  const edit = searchParams.edit ? rows.find((r) => r.id === searchParams.edit) ?? null : null;
  const form = !!searchParams.baru || !!edit;

  return (
    <div>
      <Link href="/admin/konten" className="text-sm font-semibold text-langit hover:underline">Kembali ke konten</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{j.judul}</h1>
        {!form && <Link href={`/admin/konten/${j.kunci}?baru=1`} className="btn-primary">Tambah</Link>}
      </div>
      {searchParams.ok && <p role="status" className="mt-4 rounded-xl bg-embun p-3 text-sm font-semibold">{searchParams.ok}</p>}
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{searchParams.error}</p>}

      {form && (
        <form action={simpanKonten} className="mt-6 max-w-2xl space-y-4 rounded-2xl bg-white p-6">
          <h2 className="font-display text-lg font-semibold">{edit ? "Ubah item" : "Tambah item"}</h2>
          <input type="hidden" name="_kunci" value={j.kunci} /><input type="hidden" name="id" value={edit?.id ?? ""} />
          {j.fields.map((f) => <Kolom key={f.name} f={f} row={edit} />)}
          <div className="flex gap-3"><button className="btn-primary">Simpan</button><Link href={`/admin/konten/${j.kunci}`} className="btn-ghost">Batal</Link></div>
        </form>
      )}

      {rows.length === 0 && !form ? (
        <div className="mt-6 rounded-2xl bg-white p-8 text-center">
          <p className="font-semibold">Belum ada data.</p>
          {j.bisaImpor && <form action={imporKonten}><input type="hidden" name="_kunci" value={j.kunci} /><p className="mt-1 text-sm text-mute">Impor data yang sekarang tampil di website agar bisa diedit dari sini.</p><button className="btn-primary mt-4">Impor data awal</button></form>}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-laut/10 text-xs text-mute"><tr>{j.kolom.map(([, h]) => <th key={h} className="p-4">{h}</th>)}<th>Status</th><th className="pr-4 text-right">Aksi</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-laut/5 last:border-0">
                  {j.kolom.map(([k], i) => <td key={k} className={`p-4 ${i === 0 ? "font-semibold" : ""}`}>{String(r[k] ?? "-")}</td>)}
                  <td>
                    <form action={ubahTampilKonten}><input type="hidden" name="_kunci" value={j.kunci} /><input type="hidden" name="id" value={r.id} /><input type="hidden" name="ke" value={r[j.tampil] ? "0" : "1"} />
                      <button className={`rounded-md px-2 py-1 text-xs font-semibold ${r[j.tampil] ? "bg-embun text-langit-dark" : "bg-laut/10 text-mute"}`}>{r[j.tampil] ? (j.tampil === "terbit" ? "Terbit" : "Tampil") : (j.tampil === "terbit" ? "Draf" : "Disembunyikan")}</button></form>
                  </td>
                  <td className="pr-4"><div className="flex justify-end gap-3">
                    <Link href={`/admin/konten/${j.kunci}?edit=${r.id}`} className="font-semibold text-langit hover:underline">Ubah</Link>
                    <form action={hapusKonten}><input type="hidden" name="_kunci" value={j.kunci} /><input type="hidden" name="id" value={r.id} /><button className="font-semibold text-red-600 hover:underline">Hapus</button></form>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
