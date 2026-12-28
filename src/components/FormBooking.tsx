"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import Kalender from "./Kalender";
import Icon from "./Icon";
import { JENJANG, KUOTA_MAKS, tanggalPanjang, type HariKuota } from "@/lib/booking";
import { ADMIN, rupiah } from "@/lib/site";
import { ajukanBooking, type Hasil } from "@/app/booking/actions";

const LANGKAH = ["Program dan jadwal", "Data lembaga", "Tinjau dan kirim"];
const kosong = { lembaga: "", alamat: "", pic: "", wa: "", jenjang: "", email: "", catatan: "" };
const input = "mt-1 min-h-[48px] w-full rounded-xl border border-laut/50 bg-white px-3 font-normal transition focus:border-langit focus:ring-2 focus:ring-langit/20 aria-[invalid=true]:border-red-500";
const angka = (v: string) => (/^\d+$/.test(v) ? parseInt(v, 10) : 0);
const hariLengkap = (iso: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"));
const ribuan = (n: number) => new Intl.NumberFormat("id-ID").format(n);

function Kartu({ ikon, judul, onEdit, editLabel, children }: { ikon: string; judul: string; onEdit: () => void; editLabel: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-laut/10 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b border-laut/10 bg-awan px-5 py-3.5">
        <h3 className="flex items-center gap-2.5 font-display text-base font-semibold"><span className="grid h-8 w-8 place-items-center rounded-xl bg-embun text-langit"><Icon name={ikon} className="h-4 w-4" /></span>{judul}</h3>
        <button type="button" onClick={onEdit} aria-label={editLabel} title={editLabel} className="icon-btn h-10 w-10 border border-laut/15 bg-white text-sub hover:border-langit hover:text-langit"><Icon name="edit" className="h-4 w-4" /></button>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}
const Baris = ({ k, v, penuh }: { k: string; v: string; penuh?: boolean }) => (
  <div className={penuh ? "sm:col-span-2" : ""}><dt className="text-xs font-semibold text-mute">{k}</dt><dd className="mt-0.5 break-words text-sm font-semibold">{v || "-"}</dd></div>
);

export default function FormBooking({ awal }: { awal: string[] }) {
  const { programs, plan, toggle, tambahBanyak, clear } = useApp();
  const [langkah, setLangkah] = useState(1);
  const [paxMap, setPaxMap] = useState<Record<string, string>>({});
  const [kuota, setKuota] = useState(KUOTA_MAKS);
  const [kuotaMin, setKuotaMin] = useState(1);
  const [petaHari, setPetaHari] = useState<Record<string, HariKuota>>({});
  const [tanggal, setTanggal] = useState("");
  const [d, setD] = useState(kosong);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [versi, setVersi] = useState(0);
  const [pending, mulai] = useTransition();
  const t0 = useRef(0);
  const [detik, setDetik] = useState(10);
  const [batal, setBatal] = useState(false);
  const atas = useRef<HTMLDivElement>(null);
  const jebakan = useRef<HTMLInputElement>(null);

  useEffect(() => { t0.current = Date.now(); if (awal.length) tambahBanyak(awal); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const paxDari = (slug: string) => angka(paxMap[slug] ?? "");
  const total = useMemo(() => plan.reduce((a, p) => a + angka(paxMap[p.slug] ?? ""), 0), [plan, paxMap]);
  const estimasi = useMemo(() => plan.reduce((a, p) => a + p.harga * angka(paxMap[p.slug] ?? ""), 0), [plan, paxMap]);
  const kategori = useMemo(() => Array.from(new Set(programs.map((p) => p.kategori))), [programs]);
  const hariPilih = tanggal ? petaHari[tanggal] : undefined;
  const maksEf = hariPilih?.maks ?? kuota;
  const minEf = hariPilih?.min ?? kuotaMin;
  const lewat = total > maksEf;
  const kurang = total > 0 && total < minEf;
  const persen = Math.min(100, (total / maksEf) * 100);
  const set = (k: keyof typeof kosong) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setD({ ...d, [k]: e.target.value }); if (galat[k]) setGalat({ ...galat, [k]: "" }); };

  function ke(n: number) { setLangkah(n); setHasil(null); atas.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function samakan() { const acuan = plan.map((p) => paxMap[p.slug]).find((v) => angka(v ?? "") > 0); if (!acuan) return; setPaxMap(Object.fromEntries(plan.map((p) => [p.slug, acuan]))); setGalat({ ...galat, pax: "" }); }
  function lanjut1() {
    const g: Record<string, string> = {};
    if (plan.length === 0) g.program = "Pilih minimal satu program.";
    else if (plan.some((p) => paxDari(p.slug) < 1)) g.pax = "Isi jumlah peserta (minimal 1) untuk setiap program.";
    else if (lewat) g.pax = `Total peserta ${ribuan(total)} melebihi batas ${ribuan(maksEf)} pada tanggal ini. Kurangi jumlah peserta atau ajukan di tanggal terpisah.`;
    else if (kurang) g.pax = `Total peserta minimal ${ribuan(minEf)} per pengajuan${tanggal ? " pada tanggal ini" : ""}. Saat ini baru ${ribuan(total)}.`;
    if (!tanggal) g.tanggal = "Pilih tanggal kegiatan.";
    setGalat(g); if (Object.keys(g).length === 0) ke(2);
  }
  function lanjut2() {
    const g: Record<string, string> = {};
    if (!d.lembaga.trim()) g.lembaga = "Nama sekolah atau lembaga wajib diisi.";
    if (!d.alamat.trim()) g.alamat = "Alamat wajib diisi.";
    if (!d.pic.trim()) g.pic = "Nama PIC wajib diisi.";
    if (!/^(\+?62|0)?8\d{8,12}$/.test(d.wa.replace(/[\s-]/g, ""))) g.wa = "Nomor WhatsApp tidak valid, contoh 0822 3148 4263.";
    if (!d.jenjang) g.jenjang = "Pilih jenjang atau kategori.";
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) g.email = "Format email tidak valid.";
    setGalat(g); if (Object.keys(g).length === 0) ke(3);
  }
  function kirim() {
    const fd = new FormData();
    plan.forEach((p) => { fd.append("program", p.slug); fd.set(`pax_${p.slug}`, String(paxDari(p.slug))); });
    Object.entries({ ...d, tanggal }).forEach(([k, v]) => fd.set(k, v));
    fd.set("t0", String(t0.current)); fd.set("website", jebakan.current?.value ?? "");
    mulai(async () => {
      const r = await ajukanBooking(fd);
      setHasil(r);
      if (r.ok) { clear(); setDetik(10); setBatal(false); } else { setVersi((v) => v + 1); }
      atas.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  useEffect(() => {
    if (!hasil?.ok || batal) return;
    if (detik <= 0) { window.location.href = hasil.tujuan[0].url; return; }
    const t = setTimeout(() => setDetik(detik - 1), 1000);
    return () => clearTimeout(t);
  }, [hasil, detik, batal]);

  if (hasil?.ok) {
    const r = hasil.ringkas;
    return (
      <div ref={atas} className="rise mx-auto max-w-xl scroll-mt-24 rounded-2xl bg-white p-6 shadow-xl ring-1 ring-laut/10 sm:p-8" role="status">
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-langit text-white"><Icon name="check" className="h-8 w-8" /></span>
          <h2 className="mt-4 text-2xl font-semibold">Pengajuan terkirim</h2>
          <p className="mt-2 text-sub">{hasil.tersimpan ? "Permintaanmu masuk antrean admin." : "Mode demo: pengajuan belum tersimpan di sistem."} Pengajuan ini <strong>belum final</strong> sampai admin menyetujui lewat WhatsApp.</p>
        </div>
        <div className="mt-5 rounded-xl bg-awan p-4 text-sm">
          <p className="font-semibold">{r.lembaga}</p>
          <p className="text-mute">{hariLengkap(r.tanggal)} · PIC {r.pic}</p>
          <ul className="mt-3 divide-y divide-laut/10">{r.program.map((x) => <li key={x.nama} className="flex justify-between gap-4 py-2"><span>{x.nama}</span><span className="shrink-0 font-semibold">{ribuan(x.pax)} pax</span></li>)}</ul>
          <p className="mt-2 flex justify-between border-t-2 border-laut/15 pt-3 font-semibold"><span>Total peserta</span><span>{ribuan(r.total)} pax</span></p>
        </div>

        <h3 className="mt-6 font-display text-lg font-semibold">Lanjutkan ke WhatsApp admin</h3>
        <p className="mt-1 text-sm text-mute">Pilih admin yang ingin kamu hubungi. Pesan sudah terisi otomatis.</p>
        <ul className="mt-3 space-y-2.5">
          {hasil.tujuan.map((t) => (
            <li key={t.no}>
              <a href={t.url} onClick={() => setBatal(true)}
                className={`flex min-h-[60px] items-center gap-3 rounded-xl border-2 p-3.5 transition duration-200 active:scale-[0.99] ${t.no === 1 && !batal ? "border-langit bg-embun/50" : "border-laut/10 bg-white hover:border-langit"}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"><Icon name="wa" className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">Admin {t.no}, {t.nama}{t.no === 1 && <span className="ml-2 rounded-md bg-langit px-2 py-0.5 text-[11px] font-semibold text-white">Bawaan</span>}</span><span className="block text-sm text-mute">{t.tampil}</span></span>
                <Icon name="chevron" className="h-5 w-5 -rotate-90 text-mute" />
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-4 rounded-xl bg-awan p-3.5">
          {batal ? <p className="text-sm text-sub">Pengalihan otomatis dihentikan. Pilih admin di atas kapan saja.</p> : (
            <>
              <p className="sr-only">Jika tidak memilih admin, kamu otomatis diarahkan ke Admin 1 dalam 10 detik.</p>
              <p aria-hidden className="text-sm text-sub">Tanpa pilihan, kamu diarahkan ke <strong>Admin 1 ({hasil.tujuan[0].nama})</strong> dalam <strong>{detik}</strong> detik. <button onClick={() => setBatal(true)} className="font-semibold text-langit underline">Batalkan</button></p>
              <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-langit transition-[width] duration-1000 ease-linear" style={{ width: `${(detik / 10) * 100}%` }} /></div>
            </>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-mute">Pembayaran (DP atau pelunasan) dikoordinasikan lewat WhatsApp setelah jadwal disetujui.</p>
      </div>
    );
  }

  const tinjau = langkah === 3;
  return (
    <div ref={atas} className="scroll-mt-24">
      <ol className="mb-8 flex items-center gap-2" aria-label="Langkah pengajuan">
        {LANGKAH.map((l, i) => (
          <li key={l} className="flex flex-1 items-center gap-2" aria-current={langkah === i + 1 ? "step" : undefined}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors duration-300 ${langkah > i + 1 ? "bg-langit text-white" : langkah === i + 1 ? "bg-laut text-white" : "bg-embun text-mute"}`}>
              {langkah > i + 1 ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`hidden text-sm font-semibold sm:block ${langkah === i + 1 ? "text-laut" : "text-mute"}`}>{l}</span>
            {i < 2 && <span aria-hidden className="h-0.5 flex-1 rounded bg-embun"><span className="block h-full rounded bg-langit transition-all duration-500" style={{ width: langkah > i + 1 ? "100%" : "0%" }} /></span>}
          </li>
        ))}
      </ol>

      {hasil && !hasil.ok && <p role="alert" className="rise mb-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{hasil.error}</p>}

      <div className={tinjau ? "" : "grid gap-8 lg:grid-cols-[1fr_20rem]"}>
        <div className="fade-in" key={langkah}>
          {langkah === 1 && (
            <div className="space-y-9">
              <section aria-labelledby="h-program">
                <h2 id="h-program" className="text-xl font-semibold">1. Pilih program</h2>
                <p className="mt-1 text-sm text-mute">Boleh lebih dari satu. Pilihan dari katalog ikut tersimpan di sini.</p>
                {galat.program && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{galat.program}</p>}
                <div className="mt-4 space-y-4">
                  {kategori.map((k) => (
                    <div key={k}>
                      <p className="mb-2 text-xs font-semibold text-mute">{k}</p>
                      <div className="flex flex-wrap gap-2">
                        {programs.filter((p) => p.kategori === k).map((p) => {
                          const on = plan.some((x) => x.slug === p.slug);
                          return <button key={p.slug} type="button" aria-pressed={on} onClick={() => { toggle(p.slug); if (galat.program) setGalat({ ...galat, program: "" }); }}
                            className={`min-h-[44px] rounded-lg border px-4 text-sm font-semibold transition duration-200 active:scale-95 ${on ? "border-langit bg-langit text-white" : "border-laut/15 bg-white hover:border-langit hover:text-langit"}`}>{on && <Icon name="check" className="mr-1 inline h-4 w-4" />}{p.nama}</button>;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section aria-labelledby="h-pax">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div><h2 id="h-pax" className="text-xl font-semibold">2. Jumlah peserta per program</h2><p className="mt-1 text-sm text-mute">Isi peserta untuk tiap program. Totalnya dihitung terhadap kapasitas {ribuan(maksEf)} peserta per hari{minEf > 1 ? `, dengan minimal ${ribuan(minEf)} peserta per pengajuan` : ""}.</p></div>
                  {plan.length > 1 && <button type="button" onClick={samakan} className="min-h-[44px] text-sm font-semibold text-langit hover:underline">Samakan semua dengan isian pertama</button>}
                </div>
                {plan.length === 0 ? (
                  <p className="mt-4 rounded-xl border-2 border-dashed border-laut/20 p-5 text-sm text-mute">Pilih program di atas, lalu kolom jumlah peserta untuk tiap program muncul di sini.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {plan.map((p) => {
                      const kosongPax = galat.pax && paxDari(p.slug) < 1;
                      return (
                        <li key={p.slug} className="rise flex flex-wrap items-center justify-between gap-3 rounded-xl border border-laut/10 bg-white p-4">
                          <div className="min-w-0"><p className="font-semibold leading-snug">{p.nama}</p><p className="text-xs text-mute">{rupiah(p.harga)} per peserta</p></div>
                          <div className="flex items-center gap-2">
                            <label className="sr-only" htmlFor={`pax-${p.slug}`}>Jumlah peserta {p.nama}</label>
                            <input id={`pax-${p.slug}`} type="number" inputMode="numeric" min={1} max={maksEf} placeholder="0" value={paxMap[p.slug] ?? ""} aria-invalid={!!kosongPax}
                              onChange={(e) => { setPaxMap({ ...paxMap, [p.slug]: e.target.value }); if (galat.pax) setGalat({ ...galat, pax: "" }); }}
                              className="min-h-[48px] w-28 rounded-xl border border-laut/50 bg-white px-3 text-right font-semibold transition focus:border-langit aria-[invalid=true]:border-red-500" />
                            <span className="text-sm text-mute">pax</span>
                            <button type="button" onClick={() => toggle(p.slug)} aria-label={`Hapus ${p.nama}`} className="icon-btn text-mute hover:bg-awan hover:text-red-600"><Icon name="x" className="h-5 w-5" /></button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {plan.length > 0 && (
                  <div className={`mt-4 rounded-xl p-4 transition-colors ${lewat ? "bg-red-50" : "bg-awan"}`}>
                    <div className="flex items-baseline justify-between text-sm"><span className="font-semibold">Total peserta</span><span className={`font-display text-lg font-semibold ${lewat ? "text-red-600" : ""}`}>{ribuan(total)} <span className="text-sm font-semibold text-mute">dari {ribuan(maksEf)}</span></span></div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={maksEf} aria-valuenow={Math.min(total, maksEf)} aria-label="Total peserta terhadap kapasitas harian">
                      <div className={`h-full rounded-full transition-all duration-500 ${lewat ? "bg-red-500" : persen > 80 ? "bg-amber-500" : "bg-langit"}`} style={{ width: `${persen}%` }} />
                    </div>
                    {lewat && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">Melebihi batas {ribuan(maksEf)}{tanggal ? " pada tanggal ini" : " per hari"}, pengajuan belum bisa dikirim. Kurangi peserta atau ajukan di tanggal terpisah.</p>}
                    {kurang && <p role="status" className="mt-2 text-sm font-semibold text-amber-700">Belum mencapai minimal {ribuan(minEf)} peserta per pengajuan{tanggal ? " pada tanggal ini" : ""}.</p>}
                  </div>
                )}
                {galat.pax && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{galat.pax}</p>}
              </section>

              <section aria-labelledby="h-tgl">
                <h2 id="h-tgl" className="text-xl font-semibold">3. Pilih tanggal</h2>
                <p className="mb-3 mt-1 text-sm text-mute">Tanggal yang sisa kuotanya kurang dari total pesertamu tidak bisa dipilih.</p>
                <Kalender pax={total} kuota={kuota} onData={(h, mx, mn) => { setKuota(mx); setKuotaMin(mn); setPetaHari((p) => ({ ...p, ...h })); }} value={tanggal} versi={versi} onChange={(v) => { setTanggal(v); if (galat.tanggal) setGalat({ ...galat, tanggal: "" }); }} />
                {galat.tanggal && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{galat.tanggal}</p>}
              </section>
              <button type="button" onClick={lanjut1} disabled={lewat} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">Lanjut isi data lembaga</button>
            </div>
          )}

          {langkah === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold">Data sekolah atau lembaga</h2>
              {([["lembaga", "Nama sekolah / lembaga", "text", "organization"], ["alamat", "Alamat", "text", "street-address"], ["pic", "Nama PIC", "text", "name"], ["wa", "No. WhatsApp PIC", "tel", "tel"]] as const).map(([k, label, tipe, ac]) => (
                <label key={k} className="block text-sm font-semibold">{label} <span className="text-red-600" aria-hidden>*</span>
                  <input type={tipe} autoComplete={ac} value={d[k]} onChange={set(k)} aria-invalid={!!galat[k]} aria-describedby={`e-${k}`} className={input} />
                  <span id={`e-${k}`} role="alert" className="mt-1 block text-sm font-semibold text-red-600">{galat[k]}</span>
                </label>
              ))}
              <fieldset>
                <legend className="text-sm font-semibold">Jenjang / kategori <span className="text-red-600" aria-hidden>*</span></legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {JENJANG.map((j) => <button key={j} type="button" aria-pressed={d.jenjang === j} onClick={() => { setD({ ...d, jenjang: j }); if (galat.jenjang) setGalat({ ...galat, jenjang: "" }); }}
                    className={`min-h-[44px] rounded-lg border px-4 text-sm font-semibold transition active:scale-95 ${d.jenjang === j ? "border-langit bg-langit text-white" : "border-laut/15 bg-white hover:border-langit hover:text-langit"}`}>{j}</button>)}
                </div>
                {galat.jenjang && <p role="alert" className="mt-1 text-sm font-semibold text-red-600">{galat.jenjang}</p>}
              </fieldset>
              <label className="block text-sm font-semibold">Email (opsional)
                <input type="email" autoComplete="email" value={d.email} onChange={set("email")} aria-invalid={!!galat.email} className={input} />
                <span role="alert" className="mt-1 block text-sm font-semibold text-red-600">{galat.email}</span>
              </label>
              <label className="block text-sm font-semibold">Catatan (opsional)
                <textarea rows={3} value={d.catatan} onChange={set("catatan")} className={input + " py-2"} />
              </label>
              <div className="flex flex-wrap gap-3"><button type="button" onClick={() => ke(1)} className="btn-ghost">Kembali</button><button type="button" onClick={lanjut2} className="btn-primary">Tinjau pengajuan</button></div>
            </div>
          )}

          {tinjau && (
            <div className="mx-auto max-w-4xl">
              <h2 className="text-2xl font-semibold">Tinjau pengajuan</h2>
              <p className="mt-1 text-mute">Periksa kembali sebelum dikirim. Gunakan tombol pensil untuk memperbaiki bagian yang perlu diubah.</p>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Kartu ikon="calendar" judul="Program dan jadwal" onEdit={() => ke(1)} editLabel="Edit program dan jadwal">
                  <div className="flex items-center gap-3 rounded-xl bg-embun/70 p-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-langit text-white"><Icon name="calendar" className="h-5 w-5" /></span>
                    <div><p className="text-xs font-semibold text-mute">Tanggal kegiatan</p><p className="font-display font-semibold leading-tight">{tanggal ? hariLengkap(tanggal) : "-"}</p></div>
                  </div>
                  <table className="mt-4 w-full text-sm">
                    <caption className="sr-only">Rincian program, peserta, dan estimasi biaya</caption>
                    <thead><tr className="text-left text-xs text-mute"><th className="pb-2 font-semibold">Program</th><th className="pb-2 text-right font-semibold">Peserta</th><th className="pb-2 text-right font-semibold">Estimasi</th></tr></thead>
                    <tbody className="divide-y divide-laut/10">
                      {plan.map((p) => <tr key={p.slug}><td className="py-2.5 pr-2 font-semibold">{p.nama}</td><td className="py-2.5 text-right">{ribuan(paxDari(p.slug))}</td><td className="py-2.5 text-right">{rupiah(p.harga * paxDari(p.slug))}</td></tr>)}
                    </tbody>
                    <tfoot><tr className="border-t-2 border-laut/15 font-semibold"><td className="pt-3">Total</td><td className="pt-3 text-right">{ribuan(total)} pax</td><td className="pt-3 text-right text-langit-dark">{rupiah(estimasi)}</td></tr></tfoot>
                  </table>
                  <p className="mt-3 text-xs text-mute">Estimasi harga program saja, belum termasuk transport, snack, dan makan siang.</p>
                </Kartu>

                <Kartu ikon="building" judul="Data lembaga" onEdit={() => ke(2)} editLabel="Edit data lembaga">
                  <p className="font-display text-lg font-semibold leading-snug">{d.lembaga}</p>
                  <span className="mt-1.5 inline-block rounded-md bg-embun px-2 py-1 text-xs font-semibold text-langit-dark">{d.jenjang}</span>
                  <dl className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-2">
                    <Baris k="Nama PIC" v={d.pic} /><Baris k="WhatsApp PIC" v={d.wa} />
                    <Baris k="Alamat" v={d.alamat} penuh /><Baris k="Email" v={d.email} /><Baris k="Catatan" v={d.catatan} />
                  </dl>
                </Kartu>
              </div>

              <div className="mt-5 flex gap-3 rounded-xl bg-embun p-4 text-sm text-sub">
                <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-langit" />
                <p>Pengajuan ini <strong>belum final</strong> dan belum mengunci kuota. Pembayaran (DP atau pelunasan) dikoordinasikan lewat WhatsApp resmi setelah jadwal disetujui admin.</p>
              </div>

              <div className="absolute -left-[9999px]" aria-hidden><label>Website<input ref={jebakan} tabIndex={-1} autoComplete="off" name="website" /></label></div>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => ke(2)} className="btn-ghost" disabled={pending}>Kembali</button>
                <button type="button" onClick={kirim} disabled={pending} className="btn-primary sm:min-w-[16rem]">
                  {pending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Mengirim...</> : "Kirim pengajuan"}
                </button>
              </div>
            </div>
          )}
        </div>

        {!tinjau && (
          <aside className="h-fit rounded-2xl border border-laut/10 p-5 lg:sticky lg:top-24" aria-label="Ringkasan pengajuan">
            <h3 className="font-semibold">Ringkasan</h3>
            {plan.length === 0 ? <p className="mt-2 text-sm text-mute">Belum ada program dipilih. <Link href="/program" className="font-semibold text-langit underline">Lihat katalog</Link></p> : (
              <ul className="mt-3 space-y-2 text-sm">{plan.map((p) => <li key={p.slug} className="flex justify-between gap-3"><span>{p.nama}</span><span className="shrink-0 text-mute">{paxDari(p.slug) ? `${ribuan(paxDari(p.slug))} pax` : "-"}</span></li>)}</ul>
            )}
            <div className="mt-4 space-y-1 border-t border-laut/10 pt-3 text-sm">
              <div className="flex justify-between"><span className="text-mute">Tanggal</span><span className="font-semibold">{tanggal ? tanggalPanjang(tanggal) : "-"}</span></div>
              <div className="flex justify-between"><span className="text-mute">Total peserta</span><span className={`font-semibold ${lewat ? "text-red-600" : ""}`}>{total ? `${ribuan(total)} pax` : "-"}</span></div>
              <div className="flex justify-between pt-2"><span className="text-mute">Estimasi</span><span className="font-display text-lg font-semibold">{estimasi ? rupiah(estimasi) : "-"}</span></div>
            </div>
            <p className="mt-2 text-xs text-mute">Estimasi harga program saja, belum termasuk transport, snack, dan makan siang.</p>
          </aside>
        )}
      </div>
    </div>
  );
}
