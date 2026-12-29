"use client";
import Link from "next/link";
import { useState } from "react";
import { KATEGORI_LIST, KATEGORI_META } from "@/lib/programs";

const ROT = [-5, 3, -3, 5];

export default function HeroTickets({ jumlah }: { jumlah: Record<string, number> }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [aktif, setAktif] = useState<number | null>(null);

  function gerak(e: React.MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 });
  }

  return (
    <div className="relative mx-auto h-[26rem] w-full max-w-sm" onMouseMove={gerak} onMouseLeave={() => { setPos({ x: 0, y: 0 }); setAktif(null); }}>
      {KATEGORI_LIST.map((k, i) => {
        const jml = jumlah[k] ?? 0;
        const depth = (i + 1) * 5;
        const hover = aktif === i;
        const transform = hover
          ? "translate(0px,-12px) rotate(0deg) scale(1.05)"
          : `translate(${pos.x * depth}px,${pos.y * depth}px) rotate(${ROT[i] + pos.x * (i % 2 ? 1.5 : -1.5)}deg)`;
        return (
          <Link
            key={k}
            href={`/program?kategori=${encodeURIComponent(k)}`}
            onMouseEnter={() => setAktif(i)} onFocus={() => setAktif(i)} onBlur={() => setAktif(null)}
            className="ticket-in absolute left-1/2 flex h-[6.5rem] w-72 -ml-36 items-start justify-between gap-3 rounded-3xl px-5 py-4 text-white shadow-xl shadow-laut/25 transition-transform duration-200 ease-out"
            style={{ "--d": `${350 + i * 140}ms`, top: `${i * 5.2}rem`, backgroundImage: KATEGORI_META[k].grad, transform, zIndex: hover ? 10 : i } as React.CSSProperties}
          >
            <span className="text-base font-extrabold leading-tight">{k}</span>
            <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-langit-dark">{jml} program</span>
          </Link>
        );
      })}
    </div>
  );
}
