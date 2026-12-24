"use client";
import { useRef } from "react";

/** Kartu miring mengikuti kursor (hanya mouse; sentuhan tidak terpengaruh). */
export default function Tilt({ children, className = "", max = 6 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  function gerak(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-6px)`;
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`); el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  }
  return (
    <div ref={ref} onPointerMove={gerak} onPointerLeave={() => { if (ref.current) ref.current.style.transform = ""; }} className={`tilt ${className}`}>
      {children}<span aria-hidden className="tilt-glare" />
    </div>
  );
}
