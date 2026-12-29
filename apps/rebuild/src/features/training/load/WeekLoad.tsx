import { phaseLabel } from "../planningModel";
import { meters, profileAt } from "./model";
import type { distribute } from "./week";
export function WeekLoad({
  week,
  profile,
  provisional,
}: {
  week: ReturnType<typeof distribute>;
  profile: NonNullable<ReturnType<typeof profileAt>>;
  provisional: boolean;
}) {
  if (!week.sessions.length) return null;
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 px-4 py-2 text-sm border-b border-ink/15">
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
    </div>
  );
}
