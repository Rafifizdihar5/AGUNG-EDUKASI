"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import Kalender from "./Kalender";
import Icon from "./Icon";
import { JENJANG, KUOTA_MAKS, tanggalPanjang } from "@/lib/booking";
import { rupiah } from "@/lib/site";
import { ajukanBooking, type Hasil } from "@/app/booking/actions";

const LANGKAH = ["Program dan jadwal", "Data lembaga", "Tinjau dan kirim"];
const kosong = { lembaga: "", alamat: "", pic: "", wa: "", jenjang: "", email: "", catatan: "" };
const input = "mt-1 min-h-[48px] w-full rounded-xl border-2 border-laut/15 bg-white px-3 font-normal transition focus:border-langit aria-[invalid=true]:border-red-500";

export default function FormBooking({ awal }: { awal: string[] }) {
  const { programs, plan, toggle, tambahBanyak, clear } = useApp();
  const [langkah, setLangkah] = useState(1);
  const [pax, setPax] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [d, setD] = useState(kosong);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [versi, setVersi] = useState(0);
  const [pending, mulai] = useTransition();
  const t0 = useRef(0);
  const [detik, setDetik] = useState(6);
  const [batal, setBatal] = useState(false);
  const atas = useRef<HTMLDivElement>(null);
  const jebakan = useRef<HTMLInputElement>(null);

  useEffect(() => { t0.current = Date.now(); if (awal.length) tambahBanyak(awal); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const paxN = Number(pax) || 0;
  const estimasi = useMemo(() => plan.reduce((a, p) => a + p.harga, 0) * paxN, [plan, paxN]);
  const kategori = useMemo(() => Array.from(new Set(programs.map((p) => p.kategori))), [programs]);
  const set = (k: keyof typeof kosong) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setD({ ...d, [k]: e.target.value }); if (galat[k]) setGalat({ ...galat, [k]: "" }); };

  function ke(n: number) { setLangkah(n); setHasil(null); atas.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function lanjut1() {
    const g: Record<string, string> = {};
    if (plan.length === 0) g.program = "Pilih minimal satu program.";
    if (!(paxN >= 1 && paxN <= KUOTA_MAKS)) g.pax = `Isi jumlah peserta 1 sampai ${KUOTA_MAKS}.`;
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
    plan.forEach((p) => fd.append("program", p.slug));
    Object.entries({ ...d, pax, tanggal }).forEach(([k, v]) => fd.set(k, v));
    fd.set("t0", String(t0.current)); fd.set("website", jebakan.current?.value ?? "");
    mulai(async () => {
      const r = await ajukanBooking(fd);
      setHasil(r);
      if (r.ok) { clear(); setDetik(6); setBatal(false); } else { setVersi((v) => v + 1); }
      atas.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  useEffect(() => {
    if (!hasil?.ok || batal) return;
    if (detik <= 0) { window.location.href = hasil.waUrl; return; }
    const t = setTimeout(() => setDetik(detik - 1), 1000);
    return () => clearTimeout(t);
  }, [hasil, detik, batal]);

  if (hasil?.ok) {
    const r = hasil.ringkas;
    return (
      <div ref={atas} className="rise mx-auto max-w-xl scroll-mt-24 rounded-3xl bg-white p-6 text-center shadow-xl shadow-langit/10 ring-1 ring-laut/10 sm:p-8" role="status">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-langit text-white"><Icon name="check" className="h-8 w-8" /></span>
        <h2 className="mt-4 text-2xl font-black">Pengajuan terkirim</h2>
        <p className="mt-2 text-laut/75">{hasil.tersimpan ? "Permintaanmu masuk antrean admin." : "Mode demo: pengajuan belum tersimpan di sistem."} Pengajuan ini <strong>belum final</strong> sampai admin menyetujui lewat WhatsApp.</p>
        <dl className="mt-5 space-y-2 rounded-2xl bg-awan p-4 text-left text-sm">
          {[["Lembaga", r.lembaga], ["PIC", r.pic], ["Program", r.program.join(", ")], ["Tanggal", tanggalPanjang(r.tanggal)], ["Peserta", `${r.pax} pax`]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4"><dt className="text-laut/60">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
          ))}
        </dl>
        <a href={hasil.waUrl} className="btn-primary mt-6 w-full">Lanjut ke WhatsApp admin</a>
        <p className="mt-3 text-sm text-laut/60" aria-live="polite">{batal ? "Pengalihan otomatis dibatalkan." : `Mengalihkan ke WhatsApp dalam ${detik} detik. `}{!batal && <button onClick={() => setBatal(true)} className="font-bold text-langit underline">Batalkan</button>}</p>
        <p className="mt-4 text-xs text-laut/55">Pembayaran (DP atau pelunasan) dikoordinasikan lewat WhatsApp setelah jadwal disetujui.</p>
      </div>
    );
  }

  return (
    <div ref={atas} className="scroll-mt-24">
      <ol className="mb-8 flex items-center gap-2" aria-label="Langkah pengajuan">
        {LANGKAH.map((l, i) => (
          <li key={l} className="flex flex-1 items-center gap-2" aria-current={langkah === i + 1 ? "step" : undefined}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black transition-colors duration-300 ${langkah > i + 1 ? "bg-langit text-white" : langkah === i + 1 ? "bg-laut text-white" : "bg-embun text-laut/50"}`}>
              {langkah > i + 1 ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`hidden text-sm font-bold sm:block ${langkah === i + 1 ? "text-laut" : "text-laut/50"}`}>{l}</span>
            {i < 2 && <span aria-hidden className="h-0.5 flex-1 rounded bg-embun"><span className="block h-full rounded bg-langit transition-all duration-500" style={{ width: langkah > i + 1 ? "100%" : "0%" }} /></span>}
          </li>
        ))}
      </ol>

      {hasil && !hasil.ok && <p role="alert" className="rise mb-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{hasil.error}</p>}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="fade-in" key={langkah}>
          {langkah === 1 && (
            <div className="space-y-8">
              <section aria-labelledby="h-program">
                <h2 id="h-program" className="text-xl font-black">1. Pilih program</h2>
                <p className="mt-1 text-sm text-laut/65">Boleh lebih dari satu. Pilihan dari katalog ikut tersimpan di sini.</p>
                {galat.program && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{galat.program}</p>}
                <div className="mt-4 space-y-4">
                  {kategori.map((k) => (
                    <div key={k}>
                      <p className="mb-2 text-xs font-bold text-laut/55">{k}</p>
                      <div className="flex flex-wrap gap-2">
                        {programs.filter((p) => p.kategori === k).map((p) => {
                          const on = plan.some((x) => x.slug === p.slug);
                          return <button key={p.slug} type="button" aria-pressed={on} onClick={() => { toggle(p.slug); if (galat.program) setGalat({ ...galat, program: "" }); }}
                            className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-bold transition duration-200 active:scale-95 ${on ? "border-langit bg-langit text-white" : "border-laut/15 bg-white hover:border-langit hover:text-langit"}`}>{on && <Icon name="check" className="mr-1 inline h-4 w-4" />}{p.nama}</button>;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section aria-labelledby="h-pax">
                <h2 id="h-pax" className="text-xl font-black">2. Jumlah peserta</h2>
                <label className="mt-3 block max-w-xs text-sm font-semibold">Peserta (maks. {KUOTA_MAKS} per hari)
                  <input type="number" inputMode="numeric" min={1} max={KUOTA_MAKS} value={pax} onChange={(e) => { setPax(e.target.value); if (galat.pax) setGalat({ ...galat, pax: "" }); }} aria-invalid={!!galat.pax} aria-describedby="e-pax" className={input} />
                </label>
                <p id="e-pax" role="alert" className="mt-1 text-sm font-semibold text-red-600">{galat.pax}</p>
              </section>
              <section aria-labelledby="h-tgl">
                <h2 id="h-tgl" className="text-xl font-black">3. Pilih tanggal</h2>
                <p className="mb-3 mt-1 text-sm text-laut/65">Tanggal yang sisa kuotanya kurang dari jumlah pesertamu tidak bisa dipilih.</p>
                <Kalender pax={paxN} value={tanggal} versi={versi} onChange={(v) => { setTanggal(v); if (galat.tanggal) setGalat({ ...galat, tanggal: "" }); }} />
                {galat.tanggal && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{galat.tanggal}</p>}
              </section>
              <button type="button" onClick={lanjut1} className="btn-primary w-full sm:w-auto">Lanjut isi data lembaga</button>
            </div>
          )}

          {langkah === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-black">Data sekolah atau lembaga</h2>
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
                    className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-bold transition active:scale-95 ${d.jenjang === j ? "border-langit bg-langit text-white" : "border-laut/15 bg-white hover:border-langit hover:text-langit"}`}>{j}</button>)}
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

          {langkah === 3 && (
            <div>
              <h2 className="text-xl font-black">Tinjau pengajuan</h2>
              <p className="mt-1 text-sm text-laut/65">Periksa kembali sebelum dikirim. Setelah terkirim, kamu diarahkan ke WhatsApp admin.</p>
              <dl className="mt-5 divide-y divide-laut/10 rounded-3xl bg-awan px-5 text-sm">
                {[["Program", plan.map((p) => p.nama).join(", "), 1], ["Tanggal", tanggal ? tanggalPanjang(tanggal) : "", 1], ["Peserta", `${paxN} pax`, 1], ["Lembaga", d.lembaga, 2], ["Alamat", d.alamat, 2], ["PIC", `${d.pic}, ${d.wa}`, 2], ["Jenjang", d.jenjang, 2], ["Email", d.email || "-", 2], ["Catatan", d.catatan || "-", 2]].map(([k, v, l]) => (
                  <div key={String(k)} className="flex justify-between gap-4 py-3"><dt className="text-laut/60">{k}</dt><dd className="text-right font-bold">{v}<button type="button" onClick={() => ke(l as number)} className="ml-2 font-semibold text-langit underline">ubah</button></dd></div>
                ))}
              </dl>
              <p className="mt-4 rounded-2xl bg-embun p-4 text-sm text-laut/80">Pengajuan <strong>belum final</strong> dan belum mengunci kuota. Pembayaran (DP atau pelunasan) dikoordinasikan lewat WhatsApp resmi setelah jadwal disetujui admin.</p>
              <div className="absolute -left-[9999px]" aria-hidden><label>Website<input ref={jebakan} tabIndex={-1} autoComplete="off" name="website" /></label></div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => ke(2)} className="btn-ghost" disabled={pending}>Kembali</button>
                <button type="button" onClick={kirim} disabled={pending} className="btn-primary min-w-[12rem]">
                  {pending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Mengirim...</> : "Kirim pengajuan"}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-3xl border border-laut/10 p-5 lg:sticky lg:top-24" aria-label="Ringkasan pengajuan">
          <h3 className="font-black">Ringkasan</h3>
          {plan.length === 0 ? <p className="mt-2 text-sm text-laut/60">Belum ada program dipilih. <Link href="/program" className="font-bold text-langit underline">Lihat katalog</Link></p> : (
            <ul className="mt-3 space-y-2 text-sm">{plan.map((p) => <li key={p.slug} className="flex justify-between gap-3"><span>{p.nama}</span><span className="shrink-0 text-laut/60">{rupiah(p.harga)}</span></li>)}</ul>
          )}
          <div className="mt-4 space-y-1 border-t border-laut/10 pt-3 text-sm">
            <div className="flex justify-between"><span className="text-laut/60">Tanggal</span><span className="font-bold">{tanggal ? tanggalPanjang(tanggal) : "-"}</span></div>
            <div className="flex justify-between"><span className="text-laut/60">Peserta</span><span className="font-bold">{paxN ? `${paxN} pax` : "-"}</span></div>
            <div className="flex justify-between pt-2"><span className="text-laut/60">Estimasi</span><span className="font-display text-lg font-black">{estimasi ? rupiah(estimasi) : "-"}</span></div>
          </div>
          <p className="mt-2 text-xs text-laut/50">Estimasi harga program saja, belum termasuk transport, snack, dan makan siang.</p>
        </aside>
      </div>
    </div>
  );
}
