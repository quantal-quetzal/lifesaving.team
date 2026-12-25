import type { MaterialNames } from "./catalog";
import { stockLabel, type Venue } from "./trainingContext";
import { Checkbox } from "@/components/ui/checkbox";
import { dateLabel } from "./planningDates";
import {
  occupancyLabels,
  transferable,
  transferFields,
  type TransferField,
  type TransferRow,
  transferKey,
} from "./weekModel";

function display(
  field: TransferField,
  value: TransferRow["changes"][number]["value"],
  venues: Venue[],
  names?: MaterialNames,
) {
  if (Array.isArray(value)) return stockLabel(value, names);
  if (field === "materials" && value === "unknown") return "Unbekannt";
  if (field === "venueId")
    return venues.find((v) => v._id === value)?.name ?? "–";
  if (typeof value === "boolean") return "Unbekannt";
  if (field === "lanes") return String(value);
  if (value === "") return "–";
  if (field === "occupancy")
    return occupancyLabels[value as keyof typeof occupancyLabels];
  return typeof value === "number" ? value + " m" : value;
}
export function TemplateChanges({
  rows,
  venues,
  names,
  selected,
  onChange,
}: {
  rows: TransferRow[];
  venues: Venue[];
  names?: MaterialNames;
  selected: string[];
  onChange: (keys: string[]) => void;
}) {
  if (!rows.length)
    return (
      <p>
        Keine Unterschiede bei künftigen Terminen. Manuelle Termine werden nach
        Wochentag, Uhrzeit und Trainingsart zugeordnet.
      </p>
    );
  function check(keys: string[]) {
    const n = keys.filter((k) => selected.includes(k)).length;
    return (
      <Checkbox
        checked={n === keys.length ? true : n ? "indeterminate" : false}
        onCheckedChange={(v) =>
          onChange([
            ...selected.filter((k) => !keys.includes(k)),
            ...(v ? keys : []),
          ])
        }
      />
    );
  }
  return (
    <div className="space-y-3">
      {transferFields.map((field) => {
        const items = rows.flatMap((row) => {
          const change = row.changes.find((c) => c.field === field);
          return change ? [{ row, change, id: transferKey(row, field) }] : [];
        });
        if (!items.length) return null;
        return (
          <fieldset key={field}>
            <label className="flex items-center gap-2 font-bold py-1">
              {check(items.map((i) => i.id))}
              {transferable[field]} ({items.length})
            </label>
            {items.map(({ row, change, id }) => (
              <label
                key={id}
                className="flex gap-2 items-center py-1 pl-4 [overflow-wrap:anywhere]"
              >
                {check([id])}
                <span>
                  {dateLabel(row.date)} · {row.time} ·{" "}
                  {display(field, change.previous, venues, names)} →{" "}
                  <strong>{display(field, change.value, venues, names)}</strong>
                </span>
              </label>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}
