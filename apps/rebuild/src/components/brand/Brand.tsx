import { Waves } from "lucide-react";

export function Brand() {
  return (
    <div className="flex items-center gap-3 px-1 py-1">
      <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-ink bg-lime shadow-[2px_2px_0_var(--color-ink)]">
        <Waves aria-hidden="true" className="size-[18px]" strokeWidth={2.8} />
      </span>
      <span className="text-[15px] font-black tracking-tight">
        lifesaving<span className="text-coral">.</span>team
      </span>
    </div>
  );
}
