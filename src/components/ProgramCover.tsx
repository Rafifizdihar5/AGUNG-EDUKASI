import { FOTO_ADA, KATEGORI_META, type Program } from "@/lib/programs";

export default function ProgramCover({ program: x, className = "h-44" }: { program: Program; className?: string }) {
  const meta = KATEGORI_META[x.kategori];
  const foto = x.fotoUrl ?? (FOTO_ADA.has(x.slug) ? `/program/${x.slug}.jpg` : null);
  const bg = foto ? `url(${foto}), ${meta.grad}` : meta.grad;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundImage: bg, backgroundSize: "cover", backgroundPosition: "center" }}>
      {!foto && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <span className="text-2xl font-extrabold leading-tight text-white drop-shadow sm:text-3xl">{x.nama}</span>
        </div>
      )}
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-langit-dark">{meta.pendek}</span>
      {foto && <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-laut/60 to-transparent" />}
    </div>
  );
}
