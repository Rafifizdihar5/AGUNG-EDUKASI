import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Ringkasan() {
  const sb = createClient();
  const [{ count: total }, { count: terbit }] = await Promise.all([
    sb.from("programs").select("*", { count: "exact", head: true }),
    sb.from("programs").select("*", { count: "exact", head: true }).eq("published", true),
  ]);
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Ringkasan</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-6"><p className="text-3xl font-extrabold text-langit">{total ?? 0}</p><p className="text-sm text-laut/70">program tersimpan</p></div>
        <div className="rounded-3xl bg-white p-6"><p className="text-3xl font-extrabold text-langit">{terbit ?? 0}</p><p className="text-sm text-laut/70">program tampil di website</p></div>
        <Link href="/admin/program" className="btn-primary self-center">Kelola program</Link>
      </div>
      <p className="mt-8 rounded-2xl bg-white p-5 text-sm text-laut/75">Kalender, booking, dan statistik booking akan hadir di Tahap 3.</p>
    </div>
  );
}
