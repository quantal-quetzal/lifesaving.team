import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { phaseLabel } from "../planningModel";
import { meters, profileAt } from "./model";
import type { distribute } from "./week";
export function WeekLoad({
  groupName,
  monday,
  week,
  profile,
  provisional,
}: {
  groupName: string;
  monday: string;
  week: ReturnType<typeof distribute>;
  profile: NonNullable<ReturnType<typeof profileAt>>;
  provisional: boolean;
}) {
  const [busy, setBusy] = useState(false);
  if (!week.sessions.length) return null;
  return (
    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 px-4 py-2 text-sm border-b border-ink/15">
      <b>
        {phaseLabel(profile.type, profile.occurrence)} · Woche{" "}
        {profile.index + 1}/{profile.count}
      </b>
      <span>
        {provisional ? "Normalwoche · " : ""}
        {week.minutes} Min. Wasser
      </span>
      <span>
        {week.sessions.some((s) => s.slot.goalMeters) ? "Ziel" : "Empfohlen"} ·{" "}
        {Math.round(profile.volume * 100)} %
        {week.total !== undefined && " · ca. " + meters(week.total)}
      </span>
      <Button
        variant="ghost"
        size="xs"
        className="ml-auto"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const { downloadWeek } = await import("./weekPdf");
            await downloadWeek(groupName, monday, week, provisional);
          } catch {
            toast.error("Wochen-PDF konnte nicht erstellt werden.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <FileDown aria-hidden />
        {busy ? "PDF wird erstellt…" : "Wochen-PDF"}
      </Button>
    </div>
  );
}
