import React from "react";

function inline(t: string): React.ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g).map((p, i) => {
    const b = p.match(/^\*\*([^*]+)\*\*$/); if (b) return <strong key={i}>{b[1]}</strong>;
    const a = p.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/); if (a) return <a key={i} href={a[2]} className="font-semibold text-langit underline" target="_blank" rel="noopener noreferrer">{a[1]}</a>;
    return p;
  });
}

/** Penyaji teks artikel sederhana: tanpa HTML mentah, jadi aman dari injeksi. */
export default function IsiArtikel({ teks }: { teks: string }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed text-sub">
      {teks.split(/\n{2,}/).map((blok, i) => {
        const b = blok.trim(); if (!b) return null;
        if (b.startsWith("### ")) return <h3 key={i} className="pt-2 text-xl font-semibold text-laut">{inline(b.slice(4))}</h3>;
        if (b.startsWith("## ")) return <h2 key={i} className="pt-4 text-2xl font-semibold text-laut">{inline(b.slice(3))}</h2>;
        const baris = b.split("\n");
        if (baris.every((l) => l.startsWith("- "))) return <ul key={i} className="list-disc space-y-1.5 pl-6">{baris.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        return <p key={i}>{baris.map((l, j) => <React.Fragment key={j}>{j > 0 && <br />}{inline(l)}</React.Fragment>)}</p>;
      })}
    </div>
  );
}
