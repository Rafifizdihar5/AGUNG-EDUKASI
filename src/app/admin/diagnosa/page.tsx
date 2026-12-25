import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Baris = { nama: string; ok: boolean; info: string; saran?: string };

async function coba<T>(f: () => Promise<T>): Promise<{ v?: T; err?: string }> {
  try { return { v: await f() }; } catch (e) { return { err: e instanceof Error ? e.message : String(e) }; }
}

export default async function Diagnosa() {
  const hasil: Baris[] = [];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const svc = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  hasil.push({ nama: "NEXT_PUBLIC_SUPABASE_URL", ok: /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url),
    info: !url ? "Kosong" : /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ? "Ada, format benar" : "Ada, tetapi formatnya tidak biasa",
    saran: "Bentuk yang benar: https://xxxxx.supabase.co (tanpa tanda kutip, spasi, atau garis miring di akhir). Setelah diubah, Redeploy." });
  hasil.push({ nama: "NEXT_PUBLIC_SUPABASE_ANON_KEY", ok: anon.length > 20, info: anon.length > 20 ? "Ada" : "Kosong atau terlalu pendek", saran: "Salin anon / publishable key dari Supabase, Project Settings, API. Setelah diubah, Redeploy." });
  hasil.push({ nama: "SUPABASE_SERVICE_ROLE_KEY", ok: svc.length > 20, info: svc.length > 20 ? "Ada" : "Kosong (form booking jalan dalam mode demo)", saran: "Dibutuhkan agar pengajuan booking tersimpan." });
  hasil.push({ nama: "NEXT_PUBLIC_SITE_URL", ok: true, info: process.env.NEXT_PUBLIC_SITE_URL ? "Ada" : "Belum diisi (opsional, untuk sitemap dan SEO)" });

  if (url && anon) {
    const sb = createClient();
    const u = await coba(() => sb.auth.getUser());
    const email = u.v?.data.user?.email;
    hasil.push({ nama: "Sesi login", ok: !!email, info: email ? `Masuk sebagai ${email}` : u.err ?? u.v?.error?.message ?? "Tidak ada sesi" });

    const adm = await coba(async () => sb.rpc("is_admin"));
    hasil.push({ nama: "Fungsi is_admin()", ok: !adm.err && !adm.v?.error, info: adm.err ?? adm.v?.error?.message ?? (adm.v?.data ? "Ada, akunmu terdaftar sebagai admin" : "Ada, tetapi emailmu BELUM terdaftar di tabel admins"),
      saran: "Jalankan supabase/schema.sql. Pastikan email di baris INSERT bagian bawah sama dengan email loginmu." });

    for (const t of ["programs", "admins", "bookings", "booking_programs", "payment_log", "date_rules"]) {
      const r = await coba(async () => sb.from(t).select("*", { count: "exact", head: true }));
      const e = r.err ?? r.v?.error?.message;
      hasil.push({ nama: `Tabel ${t}`, ok: !e, info: e ?? `Ada (${r.v?.count ?? 0} baris)`, saran: t === "programs" || t === "admins" ? "Jalankan supabase/schema.sql." : "Jalankan supabase/tahap3.sql setelah schema.sql." });
    }
    const k = await coba(async () => sb.rpc("kuota_kalender", { dari: "2027-01-01", sampai: "2027-01-02" }));
    hasil.push({ nama: "Fungsi kuota_kalender()", ok: !k.err && !k.v?.error, info: k.err ?? k.v?.error?.message ?? "Ada", saran: "Jalankan supabase/tahap3.sql." });
  } else {
    hasil.push({ nama: "Koneksi Supabase", ok: false, info: "Dilewati karena URL atau anon key belum benar" });
  }
  const gagal = hasil.filter((h) => !h.ok).length;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">Diagnosa sistem</h1>
      <p className="mt-2 text-sm text-laut/70">Halaman ini hanya menampilkan ada atau tidaknya pengaturan, tidak pernah menampilkan nilai kunci.</p>
      <p className={`mt-4 rounded-xl p-3 text-sm font-bold ${gagal ? "bg-red-50 text-red-700" : "bg-embun text-langit-dark"}`}>{gagal ? `${gagal} pemeriksaan gagal. Perbaiki dari atas ke bawah.` : "Semua pemeriksaan lolos."}</p>
      <ul className="mt-4 space-y-2">
        {hasil.map((h) => (
          <li key={h.nama} className="rounded-2xl bg-white p-4 text-sm">
            <p className="flex items-center gap-2 font-bold"><span aria-hidden className={h.ok ? "text-emerald-600" : "text-red-600"}>{h.ok ? "✓" : "✗"}</span><span className="sr-only">{h.ok ? "Lolos:" : "Gagal:"}</span>{h.nama}</p>
            <p className="mt-1 text-laut/70">{h.info}</p>
            {!h.ok && h.saran && <p className="mt-1 text-langit-dark">Saran: {h.saran}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm"><Link href="/admin" className="font-bold text-langit hover:underline">Kembali ke dashboard</Link></p>
    </div>
  );
}
