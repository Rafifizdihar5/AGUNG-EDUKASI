"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { KATEGORI_LIST, PROGRAMS } from "@/lib/programs";
import { CMS, parseVideo } from "@/lib/cms";
import { MITRA } from "@/lib/mitra";
import { VIDEO } from "@/lib/testimoni";
import { driveImg } from "@/lib/drive";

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

// ---------- Tahap 4: CMS ----------
const FOTO_OK = ["image/jpeg", "image/png", "image/webp"];

export async function simpanKonten(fd: FormData) {
  const sb = await butuhAdmin();
  const j = CMS[String(fd.get("_kunci"))];
  if (!j) redirect("/admin/konten");
  const id = String(fd.get("id") ?? "");
  const balik = `/admin/konten/${j.kunci}`;
  const galat = (m: string): never => redirect(`${balik}?${id ? `edit=${id}` : "baru=1"}&error=${encodeURIComponent(m)}`);

  const v: Record<string, string> = {};
  for (const f of j.fields) if (f.tipe !== "file") v[f.name] = f.tipe === "checkbox" ? (fd.get(f.name) === "on" ? "1" : "") : String(fd.get(f.name) ?? "").trim();
  const wajib = (f: (typeof j.fields)[number]) => !!f.wajib || (!!f.wajibJika && v[f.wajibJika[0]] === f.wajibJika[1]);
  const row: Record<string, unknown> = {};

  for (const f of j.fields) {
    const n = v[f.name];
    if (f.tipe === "file") continue;
    if (f.tipe === "checkbox") { row[f.name] = n === "1"; continue; }
    if (f.tipe === "number") { row[f.name] = Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0; continue; }
    if (f.tipe === "select") { if (!f.opsi!.includes(n)) galat(`${f.label} tidak valid.`); row[f.name] = n; continue; }
    if (f.tipe === "video") {
      if (n) {
        const pv = parseVideo(n);
        if (!pv) galat("Tautan video tidak dikenali. Gunakan tautan YouTube, Google Drive, atau file .mp4.");
        row.video_link = n; row.video_tipe = pv!.tipe; row.video_id = pv!.id;
      } else if (wajib(f)) galat(`${f.label} wajib diisi.`);
      else { row.video_link = null; row.video_tipe = null; row.video_id = null; }
      continue;
    }
    if (!n && wajib(f)) galat(`${f.label} wajib diisi.`);
    if (f.tipe === "slug" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n)) galat("Slug hanya boleh huruf kecil, angka, dan tanda hubung.");
    if (f.tipe === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(n)) galat(`${f.label} tidak valid.`);
    if (n.length > (f.tipe === "textarea" ? 30000 : 300)) galat(`${f.label} terlalu panjang.`);
    row[f.name] = n || null;
  }

  let ada: Record<string, unknown> | null = null;
  if (id) ada = (await sb.from(j.tabel).select("*").eq("id", id).maybeSingle()).data;
  for (const f of j.fields.filter((x) => x.tipe === "file")) {
    const file = fd.get(f.name);
    if (file instanceof File && file.size > 0) {
      if (!FOTO_OK.includes(file.type)) galat("Gambar harus berformat JPG, PNG, atau WebP.");
      if (file.size > 3 * 1024 * 1024) galat("Ukuran gambar maksimal 3 MB.");
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${j.kunci}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from("konten").upload(path, file, { contentType: file.type });
      if (error) galat("Gagal mengunggah gambar: " + error.message);
      row[f.kolomUrl!] = sb.storage.from("konten").getPublicUrl(path).data.publicUrl;
    } else if (wajib(f) && !(ada && ada[f.kolomUrl!])) galat(`${f.label} wajib diunggah.`);
  }
  if (j.kunci === "artikel") row.updated_at = new Date().toISOString();

  const { error } = id ? await sb.from(j.tabel).update(row).eq("id", id) : await sb.from(j.tabel).insert(row);
  if (error) galat(error.code === "23505" ? "Slug sudah dipakai konten lain." : error.code === "23514" ? "Data belum lengkap untuk jenis yang dipilih." : "Gagal menyimpan: " + error.message);
  segarkan();
  redirect(`${balik}?ok=${encodeURIComponent("Tersimpan.")}`);
}

export async function hapusKonten(fd: FormData) {
  const sb = await butuhAdmin();
  const j = CMS[String(fd.get("_kunci"))]; if (!j) redirect("/admin/konten");
  await sb.from(j.tabel).delete().eq("id", String(fd.get("id")));
  segarkan();
  redirect(`/admin/konten/${j.kunci}?ok=${encodeURIComponent("Dihapus.")}`);
}

export async function ubahTampilKonten(fd: FormData) {
  const sb = await butuhAdmin();
  const j = CMS[String(fd.get("_kunci"))]; if (!j) redirect("/admin/konten");
  await sb.from(j.tabel).update({ [j.tampil]: fd.get("ke") === "1" }).eq("id", String(fd.get("id")));
  segarkan();
  redirect(`/admin/konten/${j.kunci}`);
}

export async function imporKonten(fd: FormData) {
  const sb = await butuhAdmin();
  const j = CMS[String(fd.get("_kunci"))]; if (!j?.bisaImpor) redirect("/admin/konten");
  const { count } = await sb.from(j.tabel).select("*", { count: "exact", head: true });
  if (count) redirect(`/admin/konten/${j.kunci}?error=${encodeURIComponent("Tabel sudah berisi data, impor dibatalkan agar tidak ganda.")}`);
  const rows: Record<string, unknown>[] = j.kunci === "mitra"
    ? MITRA.map((m, i) => ({ nama: m.nama, jenis: m.jenis, logo_url: driveImg(m.driveId, 400), urutan: i + 1 }))
    : VIDEO.map((x, i) => ({ bentuk: "video", kategori: x.jenis, nama: x.judul, lembaga: x.lembaga, video_link: `https://drive.google.com/file/d/${x.id}/view`, video_tipe: x.tipe, video_id: x.id, urutan: i + 1 }));
  const { error } = await sb.from(j.tabel).insert(rows);
  segarkan();
  redirect(`/admin/konten/${j.kunci}?${error ? `error=${encodeURIComponent(error.message)}` : "ok=" + encodeURIComponent("Data awal berhasil diimpor.")}`);
}

export async function simpanTeks(fd: FormData) {
  const sb = await butuhAdmin();
  const visi = String(fd.get("visi") ?? "").trim(), misi = String(fd.get("misi") ?? "").trim();
  if (!visi || !misi) redirect(`/admin/konten/teks?error=${encodeURIComponent("Visi dan misi tidak boleh kosong.")}`);
  const { error } = await sb.from("konten_situs").upsert([{ kunci: "visi", nilai: visi, updated_at: new Date().toISOString() }, { kunci: "misi", nilai: misi, updated_at: new Date().toISOString() }]);
  if (error) redirect(`/admin/konten/teks?error=${encodeURIComponent(error.message)}`);
  segarkan();
  redirect(`/admin/konten/teks?ok=${encodeURIComponent("Teks tersimpan.")}`);
}

// ---------- Batas peserta (maksimal dan minimal) ----------
const angkaAtauNull = (v: FormDataEntryValue | null) => {
  const t = String(v ?? "").trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isInteger(n) ? n : NaN;
};

export async function aturKuotaGlobal(fd: FormData) {
  const sb = await butuhAdmin();
  const maks = angkaAtauNull(fd.get("maks")), min = angkaAtauNull(fd.get("min"));
  if (maks === null || min === null || Number.isNaN(maks) || Number.isNaN(min)) kembali(fd, undefined, "Isi batas maksimal dan minimal dengan bilangan bulat.");
  const { error } = await sb.rpc("atur_kuota_global", { p_maks: maks, p_min: min });
  if (error) kembali(fd, undefined, error.message);
  revalidatePath("/", "layout");
  kembali(fd, "Batas umum disimpan.");
}

export async function aturKuotaTanggal(fd: FormData) {
  const sb = await butuhAdmin();
  const tgl = String(fd.get("tanggal") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) kembali(fd, undefined, "Pilih tanggal yang valid.");
  const maks = angkaAtauNull(fd.get("maks")), min = angkaAtauNull(fd.get("min"));
  if (Number.isNaN(maks) || Number.isNaN(min)) kembali(fd, undefined, "Batas harus berupa bilangan bulat atau dikosongkan.");
  const { error } = await sb.rpc("atur_kuota_tanggal", { tgl, p_maks: maks, p_min: min, cat: String(fd.get("catatan") ?? "") });
  if (error) kembali(fd, undefined, error.message);
  revalidatePath("/", "layout");
  kembali(fd, maks === null && min === null ? "Aturan khusus tanggal dihapus, kembali ke batas umum." : "Aturan tanggal disimpan.");
}
