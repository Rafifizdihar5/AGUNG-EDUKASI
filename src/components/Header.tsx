"use client";
import Link from "next/link";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/program", label: "Program" },
  { href: "/kontak", label: "Kontak" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-extrabold text-laut">
      <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-langit text-sm text-white">AE</span>
      <span className="text-lg leading-none">Agung Edukasi</span>
    </span>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-laut/10 bg-white/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/" aria-label="Agung Edukasi, ke beranda"><Logo /></Link>
        <nav aria-label="Menu utama" className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm font-semibold text-laut/80 hover:text-langit">{n.label}</Link>
          ))}
          <Link href="/booking" className="btn-primary !py-2.5">Ajukan Booking</Link>
        </nav>
        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-laut/15 md:hidden"
          aria-expanded={open} aria-controls="menu-mobile" aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen(!open)}
        >
          <span className="text-xl leading-none">{open ? "✕" : "☰"}</span>
        </button>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label="Menu utama" className="border-t border-laut/10 bg-white md:hidden">
          <div className="wrap flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-semibold hover:bg-awan">{n.label}</Link>
            ))}
            <Link href="/booking" onClick={() => setOpen(false)} className="btn-primary mt-2">Ajukan Booking</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
