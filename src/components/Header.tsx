"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApp } from "./AppProvider";
import Icon from "./Icon";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/program", label: "Program" },
  { href: "/galeri", label: "Galeri" },
  { href: "/artikel", label: "Artikel" },
  { href: "/kontak", label: "Kontak" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-display font-black text-laut">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.webp" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" />
      <span className="text-lg leading-none">Agung Edukasi</span>
    </span>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const { plan, setDrawer } = useApp();
  const aktif = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    let last = scrollY, raf = 0;
    const f = () => {
      raf = 0; const y = scrollY; const el = ref.current; if (!el) return;
      const sembunyi = y > last && y > 240 && !open;
      el.style.transform = sembunyi ? "translateY(-100%)" : "";
      el.dataset.scrolled = y > 12 ? "1" : "";
      last = y;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(f); };
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [open]);

  const rencana = (
    <button onClick={() => setDrawer(true)} aria-label={`Rencana kunjungan, ${plan.length} program`} className="icon-btn relative border border-laut/15 text-laut hover:border-langit hover:text-langit">
      <Icon name="bookmark" className="h-5 w-5" />
      {plan.length > 0 && <span key={plan.length} className="absolute -right-1 -top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-langit px-1 text-xs font-black text-white" style={{ animation: "pop .35s var(--ease-out)" }}>{plan.length}</span>}
    </button>
  );

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-transparent bg-white/90 backdrop-blur transition-[transform,box-shadow,border-color] duration-300 data-[scrolled='1']:border-laut/10 data-[scrolled='1']:shadow-sm">
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/" aria-label="Agung Edukasi, ke beranda"><Logo /></Link>
        <nav aria-label="Menu utama" className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={aktif(n.href) ? "page" : undefined} className="group relative py-2 text-sm font-bold text-laut/80 hover:text-langit">
              {n.label}
              <span aria-hidden className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded bg-langit transition-transform duration-300 ${aktif(n.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
            </Link>
          ))}
          {rencana}
          <Link href="/booking" className="btn-primary !min-h-[40px] !py-2">Ajukan Booking</Link>
        </nav>
        <div className="flex items-center gap-2 md:hidden">
          {rencana}
          <button className="icon-btn border border-laut/15" aria-expanded={open} aria-controls="menu-mobile" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen(!open)}>
            <Icon name={open ? "x" : "menu"} className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label="Menu utama" className="fade-in border-t border-laut/10 bg-white md:hidden">
          <div className="wrap flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={aktif(n.href) ? "page" : undefined} className={`flex min-h-[44px] items-center rounded-xl px-3 font-bold ${aktif(n.href) ? "bg-embun text-langit-dark" : "hover:bg-awan"}`}>{n.label}</Link>
            ))}
            <Link href="/booking" className="btn-primary mt-2">Ajukan Booking</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
