import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: Request) {
  const bulan = new URL(req.url).searchParams.get("bulan") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) return NextResponse.json({ error: "Format bulan tidak valid" }, { status: 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ demo: true, kuotaMaks: 1000, hari: {} });

  const [y, m] = bulan.split("-").map(Number);
  const sampai = `${bulan}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`;
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb.rpc("kuota_kalender", { dari: `${bulan}-01`, sampai });
  if (error) return NextResponse.json({ error: "Gagal memuat kuota" }, { status: 502 });
  const km = await sb.rpc("kuota_maks");
  const kuotaMaks = typeof km.data === "number" ? km.data : 1000;
  const hari: Record<string, { terpakai: number; status: string }> = {};
  for (const r of data as { tanggal: string; terpakai: number; status: string }[]) hari[r.tanggal] = { terpakai: r.terpakai, status: r.status };
  return NextResponse.json({ demo: false, kuotaMaks, hari }, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60" } });
}
