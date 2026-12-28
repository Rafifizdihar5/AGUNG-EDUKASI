import Link from "next/link";
import { getTeks } from "@/lib/konten";
import { simpanTeks } from "../../actions";

export const dynamic = "force-dynamic";
const input = "mt-1 w-full rounded-xl border-2 border-laut/15 bg-white px-3 py-2 font-normal focus:border-langit";

export default async function Teks({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const { visi, misi } = await getTeks();
  return (
    <div className="max-w-2xl">
      <Link href="/admin/konten" className="text-sm font-semibold text-langit hover:underline">Kembali ke konten</Link>
      <h1 className="mt-3 text-2xl font-semibold">Visi dan misi</h1>
      {searchParams.ok && <p role="status" className="mt-4 rounded-xl bg-embun p-3 text-sm font-semibold">{searchParams.ok}</p>}
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{searchParams.error}</p>}
      <form action={simpanTeks} className="mt-6 space-y-4 rounded-2xl bg-white p-6">
        <label className="block text-sm font-semibold">Visi<textarea name="visi" rows={3} required defaultValue={visi} className={input} /></label>
        <label className="block text-sm font-semibold">Misi (satu poin per baris)<textarea name="misi" rows={6} required defaultValue={misi.join("\n")} className={input} /></label>
        <button className="btn-primary">Simpan</button>
      </form>
    </div>
  );
}
