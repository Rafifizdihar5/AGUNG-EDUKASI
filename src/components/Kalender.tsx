"use client";
import { useEffect, useRef, useState } from "react";
import { NAMA_BULAN, hariIniWIB, tambahHari, tanggalPanjang, type HariKuota } from "@/lib/booking";
import Icon from "./Icon";

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const pad = (n: number) => String(n).padStart(2, "0");

export default function Kalender({ pax, value, onChange, versi = 0, kuota, onData }: { pax: number; value: string; onChange: (iso: string) => void; versi?: number; kuota: number; onData?: (hari: Record<string, HariKuota>, maks: number, min: number) => void }) {
  const hariIni = hariIniWIB();
  const [bulan, setBulan] = useState((value || hariIni).slice(0, 7));
  const [hari, setHari] = useState<Record<string, HariKuota> | null>(null);
  const [gagal, setGagal] = useState(false);
  const [demo, setDemo] = useState(false);
  const [ulang, setUlang] = useState(0);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const fokusNanti = useRef<string | null>(null);

  useEffect(() => {
    let batal = false;
    setHari(null); setGagal(false);
    fetch(`/api/kuota?bulan=${bulan}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((j) => { if (!batal) { setHari(j.hari); setDemo(!!j.demo); onData?.(j.hari, typeof j.kuotaMaks === "number" ? j.kuotaMaks : kuota, typeof j.kuotaMin === "number" ? j.kuotaMin : 1); } })
      .catch(() => { if (!batal) setGagal(true); });
    return () => { batal = true; };
  }, [bulan, versi, ulang]);

  useEffect(() => {
    if (hari && fokusNanti.current) { refs.current[fokusNanti.current]?.focus(); fokusNanti.current = null; }
  }, [hari]);

  const [y, m] = bulan.split("-").map(Number);
  const jumlah = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const bulanIni = hariIni.slice(0, 7);
  const geser = (n: number) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); setBulan(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`); };
  const maxBulan = (() => { const d = new Date(Date.UTC(Number(bulanIni.slice(0, 4)), Number(bulanIni.slice(5)) - 1 + 18, 1)); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; })();

  function keadaan(d: string): { off: boolean; label?: string } {
    if (d < hariIni) return { off: true };
    if (!hari) return { off: true };
    const h = hari[d];
    if (!h) return { off: false };
    if (h.status === "unavailable") return { off: true, label: "Tutup" };
    if (h.status === "full") return { off: true, label: "Penuh" };
    const sisa = Math.max(0, (h.maks ?? kuota) - h.terpakai);
    if (sisa <= 0) return { off: true, label: "Penuh" };
    if (pax > 0 && pax < (h.min ?? 1)) return { off: true, label: `Min ${h.min}` };
    if (pax > 0 && sisa < pax) return { off: true, label: `Sisa ${sisa}` };
    return { off: false, label: h.terpakai > 0 ? `Sisa ${sisa}` : undefined };
  }

  const tanggalBulan = Array.from({ length: jumlah }, (_, i) => `${bulan}-${pad(i + 1)}`);
  const tabTarget = value && value.startsWith(bulan) ? value : tanggalBulan.find((d) => !keadaan(d).off) ?? tanggalBulan[0];

  function tombol(e: React.KeyboardEvent, d: string) {
    const langkah: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const n = langkah[e.key]; if (!n) return;
    e.preventDefault();
    const tujuan = tambahHari(d, n);
    if (tujuan < hariIni) return;
    if (tujuan.slice(0, 7) !== bulan) { if (tujuan.slice(0, 7) > maxBulan) return; fokusNanti.current = tujuan; setBulan(tujuan.slice(0, 7)); }
    else refs.current[tujuan]?.focus();
  }

  return (
    <div className="rounded-3xl border border-laut/10 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => geser(-1)} disabled={bulan <= bulanIni} aria-label="Bulan sebelumnya" className="icon-btn border border-laut/15 hover:border-langit hover:text-langit disabled:opacity-30"><Icon name="chevron" className="h-5 w-5 rotate-90" /></button>
        <p className="font-display text-lg font-black" aria-live="polite">{NAMA_BULAN[m - 1]} {y}</p>
        <button type="button" onClick={() => geser(1)} disabled={bulan >= maxBulan} aria-label="Bulan berikutnya" className="icon-btn border border-laut/15 hover:border-langit hover:text-langit disabled:opacity-30"><Icon name="chevron" className="h-5 w-5 -rotate-90" /></button>
      </div>

      {gagal ? (
        <div role="alert" className="mt-4 rounded-2xl bg-red-50 p-5 text-center text-sm text-red-700">
          Kalender gagal dimuat. <button type="button" onClick={() => setUlang(ulang + 1)} className="font-bold underline">Coba lagi</button> atau pilih tanggal lewat WhatsApp.
        </div>
      ) : (
        <div className="mt-4" role="group" aria-label={`Pilih tanggal, ${NAMA_BULAN[m - 1]} ${y}`} aria-busy={!hari}>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-laut/55">{HARI.map((h) => <span key={h} className="py-1">{h}</span>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: offset }, (_, i) => <span key={`k${i}`} />)}
            {tanggalBulan.map((d) => {
              const k = keadaan(d); const pilih = d === value;
              return (
                <button key={d} type="button" ref={(el) => { refs.current[d] = el; }} tabIndex={d === tabTarget ? 0 : -1}
                  aria-disabled={k.off} aria-pressed={pilih}
                  aria-label={`${tanggalPanjang(d)}${k.label ? `, ${k.label}` : ""}${k.off ? ", tidak tersedia" : ""}`}
                  onClick={() => { if (!k.off) onChange(d); }} onKeyDown={(e) => tombol(e, d)}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl text-sm font-bold transition duration-150 ${
                    pilih ? "bg-langit text-white shadow-md shadow-langit/30"
                    : k.off ? `cursor-not-allowed ${hari ? "text-laut/30" : "animate-pulse bg-awan text-transparent"} ${k.label ? "bg-awan" : ""}`
                    : "bg-embun/60 text-laut hover:bg-langit hover:text-white active:scale-95"}`}>
                  {Number(d.slice(8))}
                  {k.label && <span className={`text-[10px] font-semibold leading-none ${pilih ? "text-white/80" : "text-laut/45"}`}>{k.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-laut/60">
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-embun" />Tersedia</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-langit" />Dipilih</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-awan ring-1 ring-laut/15" />Penuh, tutup, sisa kuota kurang, atau di bawah minimal</span>
      </div>
      {demo && <p className="mt-3 text-xs text-laut/55">Mode demo: ketersediaan belum terhubung ke database.</p>}
    </div>
  );
}
