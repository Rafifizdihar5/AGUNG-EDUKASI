import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Ringkasan() {
  const sb = createClient();
  const [{ count: antre }, { count: deal }] = await Promise.all([
    sb.from("bookings").select("*", { count: "exact", head: true }).eq("status", "pending"),
    sb.from("bookings").select("*", { count: "exact", head: true }).eq("status", "deal"),
  ]);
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
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Link href="/admin/booking?tab=antrean" className="rounded-3xl bg-white p-6 transition hover:shadow-lg"><p className="text-3xl font-black text-langit">{antre ?? 0}</p><p className="text-sm text-laut/70">permintaan menunggu persetujuan</p></Link>
        <Link href="/admin/booking?tab=deal" className="rounded-3xl bg-white p-6 transition hover:shadow-lg"><p className="text-3xl font-black text-langit">{deal ?? 0}</p><p className="text-sm text-laut/70">booking Deal</p></Link>
        <Link href="/admin/kalender" className="btn-primary self-center">Buka kalender</Link>
      </div>
    </div>
  );
}
