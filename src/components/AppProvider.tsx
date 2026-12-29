"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { Program } from "@/lib/programs";
import Overlays from "./Overlays";

export interface Ctx {
  programs: Program[]; plan: Program[]; inPlan: (slug: string) => boolean;
  toggle: (slug: string) => void; remove: (slug: string) => void; clear: () => void; tambahBanyak: (slugs: string[]) => void;
  detail: string | null; bukaDetail: (slug: string | null) => void;
  drawer: boolean; setDrawer: (b: boolean) => void;
  pesan: { id: number; t: string } | null; toast: (t: string) => void; tutupToast: () => void;
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error("useApp di luar AppProvider"); return c; };
const KUNCI = "ae-rencana";

export default function AppProvider({ programs, children }: { programs: Program[]; children: React.ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [detail, setDetail] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [pesan, setPesan] = useState<{ id: number; t: string } | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KUNCI) ?? "[]"); if (Array.isArray(s)) setSlugs(s.filter((x) => typeof x === "string")); } catch { /* abaikan */ }
  }, []);
  useEffect(() => { setDrawer(false); setDetail(null); }, [pathname]);

  const simpan = useCallback((n: string[]) => { setSlugs(n); try { localStorage.setItem(KUNCI, JSON.stringify(n)); } catch { /* abaikan */ } }, []);
  const toast = useCallback((t: string) => setPesan({ id: Date.now(), t }), []);
  const plan = useMemo(() => slugs.map((s) => programs.find((p) => p.slug === s)).filter((p): p is Program => !!p), [slugs, programs]);

  const value: Ctx = {
    programs, plan, inPlan: (s) => slugs.includes(s),
    toggle: (s) => {
      const ada = slugs.includes(s);
      simpan(ada ? slugs.filter((x) => x !== s) : [...slugs, s]);
      toast(ada ? "Dihapus dari rencana" : "Ditambahkan ke rencana kunjungan");
    },
    remove: (s) => simpan(slugs.filter((x) => x !== s)),
    clear: () => simpan([]),
    tambahBanyak: (arr) => simpan(Array.from(new Set([...slugs, ...arr.filter((s) => programs.some((p) => p.slug === s))]))),
    detail, bukaDetail: setDetail, drawer, setDrawer, pesan, toast, tutupToast: () => setPesan(null),
  };
  return <C.Provider value={value}>{children}{!pathname.startsWith("/admin") && <Overlays />}</C.Provider>;
}
