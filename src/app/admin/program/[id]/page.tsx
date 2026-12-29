import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { KATEGORI_LIST } from "@/lib/programs";
import { simpanProgram } from "../../actions";

const input = "mt-1 w-full rounded-xl border border-laut/20 bg-white px-3 py-2.5 font-normal";

export default async function FormProgram({ params, searchParams }: { params: { id: string }; searchParams: { error?: string } }) {
  const baru = params.id === "baru";
  let p: Record<string, any> = { published: true, urutan: 0, aktivitas: [], catatan: [] };
  if (!baru) {
    const { data } = await createClient().from("programs").select("*").eq("id", params.id).maybeSingle();
    if (!data) notFound();
    p = data;
  }
  return (
    <div className="max-w-2xl">
      <Link href="/admin/program" className="text-sm font-semibold text-langit hover:underline">Kembali ke daftar</Link>
      <h1 className="mt-3 text-2xl font-extrabold">{baru ? "Tambah program" : `Ubah ${p.nama}`}</h1>
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p>}
      <form action={simpanProgram} className="mt-6 space-y-4 rounded-3xl bg-white p-6">
        <input type="hidden" name="id" value={baru ? "" : p.id} />
        <label className="block text-sm font-semibold">Nama program<input name="nama" required defaultValue={p.nama} className={input} /></label>
        <label className="block text-sm font-semibold">Slug (alamat URL, tidak boleh berubah-ubah demi SEO)<input name="slug" required defaultValue={p.slug} placeholder="kedok-ombo" className={input} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Kategori
            <select name="kategori" defaultValue={p.kategori} className={input}>{KATEGORI_LIST.map((k) => <option key={k}>{k}</option>)}</select>
          </label>
          <label className="block text-sm font-semibold">Harga per pax (Rp)<input name="harga" type="number" min={0} step={1000} required defaultValue={p.harga} className={input} /></label>
          <label className="block text-sm font-semibold">Durasi<input name="durasi" required defaultValue={p.durasi} placeholder="3–4 jam" className={input} /></label>
          <label className="block text-sm font-semibold">Lokasi<input name="lokasi" required defaultValue={p.lokasi} placeholder="Kota Malang" className={input} /></label>
          <label className="block text-sm font-semibold">Jenis aktivitas<input name="jenis" required defaultValue={p.jenis} placeholder="Edukasi Lapangan" className={input} /></label>
          <label className="block text-sm font-semibold">Urutan tampil<input name="urutan" type="number" defaultValue={p.urutan} className={input} /></label>
        </div>
        <label className="block text-sm font-semibold">Ringkasan singkat<textarea name="ringkas" required rows={2} defaultValue={p.ringkas} className={input} /></label>
        <label className="block text-sm font-semibold">Aktivitas (satu per baris)<textarea name="aktivitas" rows={5} defaultValue={(p.aktivitas as string[]).join("\n")} className={input} /></label>
        <label className="block text-sm font-semibold">Catatan harga (satu per baris)<textarea name="catatan" rows={3} defaultValue={(p.catatan as string[]).join("\n")} className={input} /></label>
        <div>
          <label className="block text-sm font-semibold">Foto program (JPG, PNG, atau WebP, maks. 3 MB)
            <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className={input} />
          </label>
          {p.foto_url && <p className="mt-2 text-xs text-laut/60">Foto saat ini: <a href={p.foto_url} target="_blank" rel="noopener noreferrer" className="text-langit underline">lihat</a>. Unggah baru untuk menggantinya.</p>}
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input name="published" type="checkbox" defaultChecked={p.published} className="h-4 w-4" />Tampilkan di website</label>
        <button className="btn-primary">Simpan</button>
      </form>
    </div>
  );
}
