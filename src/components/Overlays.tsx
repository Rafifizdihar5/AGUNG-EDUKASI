"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "./AppProvider";
import Icon from "./Icon";
import ProgramCover from "./ProgramCover";
import { KATEGORI_META } from "@/lib/programs";
import { rupiah, waLink } from "@/lib/site";

function useDialog(buka: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
    document.documentElement.style.overflow = buka ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [buka]);
  return ref;
}
const klikLatar = (tutup: () => void) => (e: React.MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) tutup(); };

function LihatCepat() {
  const { programs, detail, bukaDetail, inPlan, toggle, toast } = useApp();
  const p = programs.find((x) => x.slug === detail);
  const ref = useDialog(!!p);
  const tutup = () => bukaDetail(null);
  async function salin() {
    try { await navigator.clipboard.writeText(`${location.origin}/program/${p!.slug}`); toast("Tautan program disalin"); } catch { toast("Gagal menyalin tautan"); }
  }
  return (
    <dialog ref={ref} className="modal w-[min(40rem,calc(100%-1.5rem))]" aria-labelledby="lc-judul" onClose={tutup} onClick={klikLatar(tutup)}>
      {p && (
        <div className="sheet relative max-h-[88dvh] overflow-y-auto rounded-2xl bg-white shadow-lg">
          <button onClick={tutup} aria-label="Tutup" className="icon-btn absolute right-3 top-3 z-10 bg-white/90 text-laut hover:bg-white"><Icon name="x" /></button>
          <ProgramCover program={p} className="h-48" />
          <div className="p-6">
            <p className="flex items-center gap-2 text-sm text-mute"><i aria-hidden className="h-2 w-2 rounded-full" style={{ background: KATEGORI_META[p.kategori].titik }} />{KATEGORI_META[p.kategori].pendek}</p>
            <h2 id="lc-judul" className="mt-1 pr-12 font-display text-2xl font-semibold">{p.nama}</h2>
            <p className="mt-2 text-sub">{p.ringkas}</p>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
              {[["Harga", `${rupiah(p.harga)}/pax`], ["Durasi", p.durasi], ["Lokasi", p.lokasi]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-awan p-3"><dt className="text-xs text-mute">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
              ))}
            </dl>
            <ul className="mt-4 space-y-1.5 text-sm">{p.aktivitas.slice(0, 4).map((a) => <li key={a} className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-langit" />{a}</li>)}</ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => toggle(p.slug)} className={inPlan(p.slug) ? "btn-ghost" : "btn-primary"}>
                <Icon name={inPlan(p.slug) ? "check" : "plus"} className="h-4 w-4" />{inPlan(p.slug) ? "Ada di rencana" : "Tambah ke rencana"}
              </button>
              <Link href={`/program/${p.slug}`} className="btn-ghost">Lihat detail</Link>
              <button onClick={salin} className="btn-ghost" aria-label="Salin tautan program"><Icon name="link" className="h-4 w-4" />Salin tautan</button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function LaciRencana() {
  const { plan, drawer, setDrawer, remove, clear } = useApp();
  const ref = useDialog(drawer);
  const tutup = () => setDrawer(false);
  const total = plan.reduce((a, p) => a + p.harga, 0);
  return (
    <dialog ref={ref} className="modal drawer" aria-labelledby="lr-judul" onClose={tutup} onClick={klikLatar(tutup)}>
      <div className="sheet flex h-full flex-col bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-laut/10 p-5">
          <h2 id="lr-judul" className="text-xl font-semibold">Rencana kunjungan</h2>
          <button onClick={tutup} aria-label="Tutup" className="icon-btn hover:bg-awan"><Icon name="x" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {plan.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-embun text-langit"><Icon name="bookmark" /></span>
                <p className="mt-4 font-semibold">Belum ada program dipilih</p>
                <p className="mt-1 text-sm text-mute">Tekan tombol + pada kartu program untuk menyusun rencana. Boleh lebih dari satu.</p>
                <Link href="/program" className="btn-primary mt-5" onClick={tutup}>Jelajahi program</Link>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">
              {plan.map((p) => (
                <li key={p.slug} className="flex items-center justify-between gap-3 rounded-xl bg-awan p-4">
                  <div><p className="font-semibold leading-snug">{p.nama}</p><p className="text-sm text-mute">{rupiah(p.harga)} /pax · {p.durasi}</p></div>
                  <button onClick={() => remove(p.slug)} aria-label={`Hapus ${p.nama}`} className="icon-btn shrink-0 text-mute hover:bg-white hover:text-red-600"><Icon name="x" className="h-5 w-5" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {plan.length > 0 && (
          <div className="border-t border-laut/10 p-5">
            <div className="flex items-baseline justify-between"><span className="text-sm text-sub">Total harga program</span><span className="text-xl font-semibold">{rupiah(total)}<span className="text-xs font-semibold text-mute"> /pax</span></span></div>
            <p className="mt-1 text-xs text-mute">Belum termasuk transport, snack, dan makan siang kecuali tertulis di catatan harga.</p>
            <Link href={`/booking?program=${plan.map((p) => p.slug).join(",")}`} className="btn-primary mt-4 w-full" onClick={tutup}>Lanjut ajukan booking</Link>
            <button onClick={clear} className="mt-2 w-full py-2 text-sm font-semibold text-mute hover:text-red-600">Kosongkan rencana</button>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Tray() {
  const { plan, setDrawer } = useApp();
  const path = usePathname();
  if (plan.length === 0 || path.startsWith("/booking")) return null;
  const total = plan.reduce((a, p) => a + p.harga, 0);
  return (
    <button onClick={() => setDrawer(true)} aria-label={`Buka rencana kunjungan, ${plan.length} program`}
      className="fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-6.5rem)] items-center gap-3 rounded-2xl bg-laut px-4 py-3 text-left text-white shadow-lg transition hover:bg-langit-dark active:scale-[0.98]"
      style={{ animation: "tray-in .5s var(--ease-out) both" }}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-sm font-semibold text-langit">{plan.length}</span>
      <span className="min-w-0 text-sm font-semibold leading-tight"><span className="block truncate">Rencana kunjungan</span><span className="block text-xs font-medium text-white/70">{rupiah(total)} /pax</span></span>
    </button>
  );
}

function Toast() {
  const { pesan, tutupToast } = useApp();
  useEffect(() => { if (!pesan) return; const t = setTimeout(tutupToast, 2400); return () => clearTimeout(t); }, [pesan, tutupToast]);
  if (!pesan) return null;
  return (
    <div key={pesan.id} role="status" aria-live="polite" className="fixed bottom-24 left-1/2 z-50 flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-laut shadow-xl ring-1 ring-laut/10"
      style={{ animation: "toast-in .35s var(--ease-out) both" }}>
      <Icon name="check" className="h-4 w-4 text-langit" />{pesan.t}
    </div>
  );
}

function Melayang() {
  const [atas, setAtas] = useState(false);
  useEffect(() => {
    const f = () => setAtas(window.scrollY > 700);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {atas && (
        <button onClick={() => window.scrollTo({ top: 0 })} aria-label="Kembali ke atas" className="icon-btn h-12 w-12 bg-white text-laut shadow-lg ring-1 ring-laut/10 hover:text-langit" style={{ animation: "bubble-in .35s var(--ease-out) both" }}>
          <Icon name="up" />
        </button>
      )}
      <a href={waLink("Halo Agung Edukasi, saya ingin konsultasi program.")} aria-label="Chat WhatsApp admin"
        className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366] sm:h-14 sm:w-14 text-white shadow-xl transition-colors hover:bg-[#1FB958] active:scale-95">
        <Icon name="wa" className="h-7 w-7" />
      </a>
    </div>
  );
}

function Progres() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const f = () => { raf = 0; const h = document.documentElement; const p = h.scrollHeight - innerHeight; if (ref.current) ref.current.style.transform = `scaleX(${p > 0 ? Math.min(scrollY / p, 1) : 0})`; };
    const on = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-1 origin-left scale-x-0 bg-langit" ref={ref} />;
}

export default function Overlays() {
  return <><Progres /><LihatCepat /><LaciRencana /><Tray /><Toast /><Melayang /></>;
}
