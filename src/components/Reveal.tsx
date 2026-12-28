/** Dulu menganimasikan muncul saat scroll. Sekarang konten langsung tampil; gerak hanya dipakai bila punya tujuan. */
export default function Reveal({ children, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
