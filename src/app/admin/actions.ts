"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { KATEGORI_LIST, PROGRAMS } from "@/lib/programs";

async function butuhAdmin() {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data } = await sb.from("admins").select("email").eq("email", user.email ?? "").maybeSingle();
  if (!data) redirect("/admin/login?error=bukan-admin");
  return sb;
}
const segarkan = () => { revalidatePath("/", "layout"); };
const baris = (fd: FormData, k: string) => String(fd.get(k) ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

export async function login(fd: FormData) {
  const sb = createClient();
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email") ?? "").trim(), password: String(fd.get("password") ?? "") });
  if (error) redirect("/admin/login?error=salah");
  redirect("/admin");
}

export async function logout() {
  await createClient().auth.signOut();
  redirect("/admin/login");
}

export async function simpanProgram(fd: FormData) {
  const sb = await butuhAdmin();
  const id = String(fd.get("id") ?? "");
  const balik = (pesan: string) => redirect(`/admin/program/${id || "baru"}?error=${encodeURIComponent(pesan)}`);

  const slug = String(fd.get("slug") ?? "").trim().toLowerCase();
  const nama = String(fd.get("nama") ?? "").trim();
  const kategori = String(fd.get("kategori") ?? "");
  const harga = Number(fd.get("harga"));
  const durasi = String(fd.get("durasi") ?? "").trim();
  const lokasi = String(fd.get("lokasi") ?? "").trim();
  const jenis = String(fd.get("jenis") ?? "").trim();
  const ringkas = String(fd.get("ringkas") ?? "").trim();

  if (!nama || !durasi || !lokasi || !jenis || !ringkas) balik("Semua kolom bertanda wajib harus diisi.");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) balik("Slug hanya boleh huruf kecil, angka, dan tanda hubung (contoh: kedok-ombo).");
  if (!(KATEGORI_LIST as string[]).includes(kategori)) balik("Kategori tidak valid.");
  if (!Number.isInteger(harga) || harga < 0) balik("Harga harus bilangan bulat tidak negatif.");

  const row: Record<string, unknown> = {
    slug, nama, kategori, harga, durasi, lokasi, jenis, ringkas,
    aktivitas: baris(fd, "aktivitas"), catatan: baris(fd, "catatan"),
    published: fd.get("published") === "on", urutan: Number(fd.get("urutan")) || 0, updated_at: new Date().toISOString(),
  };

  const file = fd.get("foto");
  if (file instanceof File && file.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) balik("Foto harus berformat JPG, PNG, atau WebP.");
    if (file.size > 3 * 1024 * 1024) balik("Ukuran foto maksimal 3 MB.");
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${slug}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("program").upload(path, file, { contentType: file.type });
    if (error) balik("Gagal mengunggah foto: " + error.message);
    row.foto_url = sb.storage.from("program").getPublicUrl(path).data.publicUrl;
  }

  const { error } = id ? await sb.from("programs").update(row).eq("id", id) : await sb.from("programs").insert(row);
  if (error) balik(error.code === "23505" ? "Slug sudah dipakai program lain." : "Gagal menyimpan: " + error.message);
  segarkan();
  redirect("/admin/program?ok=tersimpan");
}

export async function hapusProgram(fd: FormData) {
  const sb = await butuhAdmin();
  await sb.from("programs").delete().eq("id", String(fd.get("id")));
  segarkan();
  redirect("/admin/program?ok=dihapus");
}

export async function ubahTerbit(fd: FormData) {
  const sb = await butuhAdmin();
  await sb.from("programs").update({ published: fd.get("ke") === "1", updated_at: new Date().toISOString() }).eq("id", String(fd.get("id")));
  segarkan();
  redirect("/admin/program");
}

export async function imporAwal() {
  const sb = await butuhAdmin();
  const rows = PROGRAMS.map((p, i) => ({
    slug: p.slug, nama: p.nama, kategori: p.kategori, harga: p.harga, durasi: p.durasi, lokasi: p.lokasi, jenis: p.jenis,
    ringkas: p.ringkas, aktivitas: p.aktivitas, catatan: p.catatan, published: true, urutan: i + 1,
  }));
  const { error } = await sb.from("programs").upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
  segarkan();
  redirect(error ? `/admin/program?error=${encodeURIComponent(error.message)}` : "/admin/program?ok=diimpor");
}

// ---------- Tahap 3: booking & kalender ----------
function kembali(fd: FormData, ok?: string, error?: string): never {
  const dasar = String(fd.get("balik") ?? "/admin/booking");
  const aman = dasar.startsWith("/admin/") ? dasar : "/admin/booking";
  const u = new URL(aman, "http://x");
  if (ok) u.searchParams.set("ok", ok); else u.searchParams.delete("ok");
  if (error) u.searchParams.set("error", error); else u.searchParams.delete("error");
  redirect(u.pathname + u.search);
}

export async function setujuiBooking(fd: FormData) {
  const sb = await butuhAdmin();
  const { data, error } = await sb.rpc("setujui_booking", { bid: String(fd.get("id")) });
  if (error) kembali(fd, undefined, error.message);
  revalidatePath("/admin", "layout");
  kembali(fd, `Disetujui. Kode booking: ${data}`);
}

export async function tolakBooking(fd: FormData) {
  const sb = await butuhAdmin();
  const { error } = await sb.rpc("tolak_booking", { bid: String(fd.get("id")) });
  if (error) kembali(fd, undefined, error.message);
  revalidatePath("/admin", "layout");
  kembali(fd, "Permintaan ditolak.");
}

export async function ubahPembayaran(fd: FormData) {
  const sb = await butuhAdmin();
  const { error } = await sb.rpc("ubah_pembayaran", { bid: String(fd.get("id")), st: String(fd.get("status")), cat: String(fd.get("catatan") ?? "") });
  if (error) kembali(fd, undefined, error.message);
  revalidatePath("/admin", "layout");
  kembali(fd, "Status pembayaran diperbarui.");
}

export async function aturTanggal(fd: FormData) {
  const sb = await butuhAdmin();
  const { error } = await sb.rpc("atur_tanggal", { tgl: String(fd.get("tanggal")), st: String(fd.get("status")), cat: String(fd.get("catatan") ?? "") });
  if (error) kembali(fd, undefined, error.message);
  revalidatePath("/admin", "layout");
  kembali(fd, "Aturan tanggal disimpan.");
}
