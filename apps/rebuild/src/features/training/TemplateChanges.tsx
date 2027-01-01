import { focusLabels } from "./catalog";
import { type Venue } from "./trainingContext";
import { Checkbox } from "@/components/ui/checkbox";
import { dateLabel } from "./planningDates";
import {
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
) {
  if (Array.isArray(value))
    return value.map((k) => focusLabels[k]).join(", ") || "Automatisch";
  if (value === "") return "–";
  if (field === "venueId" || field === "location")
    return venues.find((v) => v._id === value)?.name ?? value;
  if (field === "lanes") return String(value);
  return typeof value === "number" ? value + " m" : value;
}
export function TemplateChanges({
  rows,
  venues,
  selected,
  onChange,
}: {
  rows: TransferRow[];
  venues: Venue[];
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
            {items.length > 1 && (
              <label className="flex items-center gap-2 font-bold py-1">
                {check(items.map((i) => i.id))}
                {transferable[field]} ({items.length})
              </label>
            )}
            {items.map(({ row, change, id }) => (
              <label
                key={id}
                className="flex gap-2 items-center py-1 [overflow-wrap:anywhere]"
              >
                {check([id])}
                <span>
                  {items.length === 1 && (
                    <strong className="block">{transferable[field]}</strong>
                  )}{" "}
                  {dateLabel(row.date)} · {row.time} ·{" "}
                  {display(field, change.previous, venues)} →{" "}
                  <strong>{display(field, change.value, venues)}</strong>
                </span>
              </label>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}
