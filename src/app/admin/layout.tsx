import type { Metadata } from "next";
import Link from "next/link";
import { adaSupabase, createClient } from "@/lib/supabase/server";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let user: { email?: string } | null = null;
  try { user = adaSupabase() ? (await createClient().auth.getUser()).data.user : null; } catch { user = null; }
  return (
    <div className="min-h-[70vh] bg-awan">
      {user && (
        <div className="border-b border-laut/10 bg-white">
          <div className="wrap flex h-14 items-center justify-between text-sm font-semibold">
            <nav aria-label="Menu admin" className="flex gap-5 overflow-x-auto whitespace-nowrap">
              <Link href="/admin" className="hover:text-langit">Ringkasan</Link>
              <Link href="/admin/booking" className="hover:text-langit">Booking</Link>
              <Link href="/admin/kalender" className="hover:text-langit">Kalender</Link>
              <Link href="/admin/pengaturan" className="hover:text-langit">Batas peserta</Link>
              <Link href="/admin/program" className="hover:text-langit">Program</Link>
              <Link href="/admin/konten" className="hover:text-langit">Konten</Link>
              <Link href="/admin/diagnosa" className="text-laut/60 hover:text-langit">Diagnosa</Link>
              <Link href="/" className="text-laut/60 hover:text-langit">Lihat website</Link>
            </nav>
            <form action={logout}><button className="text-laut/70 hover:text-langit">Keluar ({user.email})</button></form>
          </div>
        </div>
      )}
      <div className="wrap py-10">{children}</div>
    </div>
  );
}
