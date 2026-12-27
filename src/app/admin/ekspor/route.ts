import writeExcelFile from "write-excel-file/node";
import { createClient } from "@/lib/supabase/server";
import { tanggalPanjang } from "@/lib/booking";

export const dynamic = "force-dynamic";
const BAYAR: Record<string, string> = { belum_bayar: "Belum bayar", dp: "DP", lunas: "Lunas", dibatalkan: "Dibatalkan" };
const STATUS: Record<string, string> = { pending: "Antrean", deal: "Deal", ditolak: "Ditolak" };
const HEAD = ["Kode Booking", "Tanggal Kegiatan", "Lembaga", "Jenjang", "PIC", "WhatsApp", "Program (peserta)", "Total Pax", "Status Booking", "Status Bayar", "Catatan Bayar", "Diajukan", "TEAM 1", "TEAM 2", "TEAM 3"];

export async function GET(req: Request) {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  const admin = user?.email ? (await sb.from("admins").select("email").eq("email", user.email).maybeSingle()).data : null;
  if (!admin) return new Response("Tidak diizinkan", { status: 401 });

  const q = new URL(req.url).searchParams;
  const format = q.get("format") === "xlsx" ? "xlsx" : "csv";
  const semua = q.get("status") === "semua";
  let kueri = sb.from("bookings").select("*, booking_programs(nama,pax)").order("tanggal", { ascending: true });
  if (!semua) kueri = kueri.eq("status", "deal");
  const { data, error } = await kueri.limit(5000);
  if (error) return new Response("Gagal mengambil data: " + error.message, { status: 500 });
  const rows = (data ?? []) as any[];

  const baris = rows.map((b) => [
    b.kode ?? "-", b.tanggal, b.lembaga, b.jenjang, b.pic, b.wa,
    (b.booking_programs ?? []).map((p: any) => `${p.nama} (${p.pax ?? b.pax})`).join("; "),
    b.pax, STATUS[b.status], b.status === "deal" ? BAYAR[b.pembayaran] : "-", b.catatan_bayar ?? "",
    new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(b.created_at)),
    "", "", "",
  ]);
  const nama = `rekap-booking-${new Date().toISOString().slice(0, 10)}`;

  if (format === "csv") {
    const esc = (v: unknown) => { const s = String(v ?? ""); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const csv = "\ufeff" + [HEAD, ...baris].map((r) => r.map(esc).join(",")).join("\r\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nama}.csv"` } });
  }

  const bulan = new Map<string, { n: number; pax: number }>();
  for (const b of rows.filter((x) => x.status === "deal" && x.pembayaran !== "dibatalkan")) {
    const k = String(b.tanggal).slice(0, 7); const c = bulan.get(k) ?? { n: 0, pax: 0 }; c.n += 1; c.pax += b.pax; bulan.set(k, c);
  }
  const th = (value: string) => ({ value, fontWeight: "bold" as const, backgroundColor: "#DCEBFF" });
  const buf = await writeExcelFile([
    { sheet: "Booking", data: [HEAD.map(th), ...baris.map((r) => r.map((v, i) => (i === 7 ? { value: Number(v), type: Number } : { value: String(v ?? "") })))], columns: [{ width: 18 }, { width: 14 }, { width: 28 }, { width: 12 }, { width: 18 }, { width: 16 }, { width: 50 }, { width: 10 }, { width: 14 }, { width: 14 }, { width: 24 }, { width: 18 }, { width: 12 }, { width: 12 }, { width: 12 }], stickyRowsCount: 1 },
    { sheet: "Rekap Bulanan", data: [["Bulan", "Jumlah Booking Deal", "Total Peserta"].map(th), ...Array.from(bulan.entries()).sort().map(([k, c]) => [{ value: k }, { value: c.n, type: Number }, { value: c.pax, type: Number }])], columns: [{ width: 14 }, { width: 22 }, { width: 16 }] },
  ]).toBuffer();
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${nama}.xlsx"` } });
}
