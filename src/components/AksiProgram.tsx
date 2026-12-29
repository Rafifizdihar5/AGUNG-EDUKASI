"use client";
import { useApp } from "./AppProvider";
import Icon from "./Icon";

export default function AksiProgram({ slug }: { slug: string }) {
  const { inPlan, toggle, toast } = useApp();
  const ada = inPlan(slug);
  return (
    <div className="mt-3 grid grid-cols-[1fr_auto] gap-3">
      <button onClick={() => toggle(slug)} aria-pressed={ada} className={ada ? "btn-ghost" : "btn-ghost !border-langit !text-langit"}>
        <Icon name={ada ? "check" : "plus"} className="h-4 w-4" />{ada ? "Ada di rencana" : "Tambah ke rencana"}
      </button>
      <button aria-label="Salin tautan program" className="icon-btn border-2 border-laut/15 hover:border-langit hover:text-langit"
        onClick={async () => { try { await navigator.clipboard.writeText(location.href); toast("Tautan program disalin"); } catch { toast("Gagal menyalin tautan"); } }}>
        <Icon name="link" className="h-5 w-5" />
      </button>
    </div>
  );
}
