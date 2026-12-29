import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
const BAYAR: Record<string, string> = { belum_bayar: "Belum bayar", dp: "DP", lunas: "Lunas", dibatalkan: "Dibatalkan" };
const STATUS: Record<string, string> = { pending: "Antrean", deal: "Deal", ditolak: "Ditolak" };
const HEAD = ["Kode Booking", "Tanggal Kegiatan", "Lembaga", "Jenjang", "PIC", "WhatsApp", "Program (peserta)", "Total Pax", "Status Booking", "Status Bayar", "Catatan Bayar", "Diajukan", "TEAM 1", "TEAM 2", "TEAM 3"];

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  // Excel diganti Google Sheets yang terhubung otomatis. Tautan unduhan lama diarahkan ke sana.
  if (q.get("format") === "xlsx") return NextResponse.redirect(SITE.rekapSheetUrl);

  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  const admin = user?.email ? (await sb.from("admins").select("email").eq("email", user.email).maybeSingle()).data : null;
  if (!admin) return new Response("Tidak diizinkan", { status: 401 });

  let kueri = sb.from("bookings").select("*, booking_programs(nama,pax)").order("tanggal", { ascending: true });
  if (q.get("status") !== "semua") kueri = kueri.eq("status", "deal");
  const { data, error } = await kueri.limit(5000);
  if (error) return new Response("Gagal mengambil data: " + error.message, { status: 500 });

  const baris = ((data ?? []) as any[]).map((b) => [
    b.kode ?? "-", b.tanggal, b.lembaga, b.jenjang, b.pic, b.wa,
    (b.booking_programs ?? []).map((p: any) => `${p.nama} (${p.pax ?? b.pax})`).join("; "),
    b.pax, STATUS[b.status], b.status === "deal" ? BAYAR[b.pembayaran] : "-", b.catatan_bayar ?? "",
    new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(b.created_at)),
    "", "", "",
  ]);
  const esc = (v: unknown) => { const s = String(v ?? ""); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = "\ufeff" + [HEAD, ...baris].map((r) => r.map(esc).join(",")).join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rekap-booking-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
