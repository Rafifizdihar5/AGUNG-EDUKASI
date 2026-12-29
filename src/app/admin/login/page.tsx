import { login } from "../actions";

const PESAN: Record<string, string> = {
  salah: "Email atau kata sandi salah.",
  "bukan-admin": "Akun ini tidak terdaftar sebagai admin.",
  env: "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di Vercel.",
};

export default function Login({ searchParams }: { searchParams: { error?: string } }) {
  const err = searchParams.error ? PESAN[searchParams.error] ?? "Terjadi kesalahan." : null;
  return (
    <div className="mx-auto max-w-sm rounded-3xl bg-white p-8 shadow-lg shadow-langit/10">
      <h1 className="text-2xl font-extrabold">Masuk admin</h1>
      {err && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <form action={login} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">Email
          <input name="email" type="email" required autoComplete="username" className="mt-1 w-full rounded-xl border border-laut/20 px-3 py-2.5 font-normal" />
        </label>
        <label className="block text-sm font-semibold">Kata sandi
          <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-xl border border-laut/20 px-3 py-2.5 font-normal" />
        </label>
        <button className="btn-primary w-full">Masuk</button>
      </form>
    </div>
  );
}
