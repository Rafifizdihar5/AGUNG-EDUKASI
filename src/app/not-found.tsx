import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap max-w-xl py-24 text-center">
      <p className="font-display text-7xl font-semibold text-langit">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Halaman ini tersesat di luar kelas</h1>
      <p className="mt-2 text-sub">Alamat yang kamu tuju tidak ditemukan. Kembali ke beranda atau lihat program yang tersedia.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="btn-primary">Ke beranda</Link><Link href="/program" className="btn-ghost">Lihat program</Link></div>
    </div>
  );
}
