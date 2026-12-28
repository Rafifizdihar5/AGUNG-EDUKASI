"use client";
import Link from "next/link";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center">
      <h1 className="text-xl font-black">Dashboard mengalami kendala</h1>
      <p className="mt-2 text-sm text-laut/70">Penyebab paling umum: pengaturan Supabase di Vercel atau skrip SQL belum lengkap. Halaman diagnosa akan menunjukkan bagian yang bermasalah.</p>
      {error.digest && <p className="mt-3 text-xs text-laut/50">Kode: {error.digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/admin/diagnosa" className="btn-primary">Buka diagnosa</Link>
        <button onClick={reset} className="btn-ghost">Coba lagi</button>
      </div>
    </div>
  );
}
