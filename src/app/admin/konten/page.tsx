import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CMS } from "@/lib/cms";

export default async function Konten() {
  const sb = createClient();
  const jumlah = await Promise.all(Object.values(CMS).map(async (j) => (await sb.from(j.tabel).select("*", { count: "exact", head: true })).count ?? 0));
  return (
    <div>
      <h1 className="text-2xl font-semibold">Konten website</h1>
      <p className="mt-1 text-sm text-mute">Kelola isi website tanpa mengubah kode. Perubahan tampil di website dalam sekitar 1 menit.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {Object.values(CMS).map((j, i) => (
          <li key={j.kunci}><Link href={`/admin/konten/${j.kunci}`} className="block h-full rounded-2xl bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
            <p className="font-display text-lg font-semibold">{j.judul}</p><p className="mt-1 text-sm text-mute">{j.deskripsi}</p><p className="mt-3 text-sm font-semibold text-langit">{jumlah[i]} item</p>
          </Link></li>
        ))}
        <li><Link href="/admin/konten/teks" className="block h-full rounded-2xl bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg"><p className="font-display text-lg font-semibold">Visi dan misi</p><p className="mt-1 text-sm text-mute">Teks di halaman Tentang Kami.</p></Link></li>
      </ul>
    </div>
  );
}
