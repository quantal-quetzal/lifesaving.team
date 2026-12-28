import { TemplateChanges } from "./TemplateChanges";
import { EventList, EventNotices } from "./EventStrip";
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { dateLabel, isoWeekLabel, plainDay, weekMonday } from "./planningDates";

import {
  offsetDate,
  berlinNow,
  scheduleError,
  selectedChanges,
  candidates,
  weekdays,
  type Slot,
} from "./weekModel";

export function ApplyTemplateDialog({
  groupId,
  monday,
  update,
  singleWeek,
  slots,
  revision,
  close,
  done,
}: {
  groupId: Id<"trainingGroups">;
  monday: string;
  update: boolean;
  singleWeek: boolean;
  slots: Slot[];
  revision: number;
  close: () => void;
  done: (start: string) => void;
}) {
  const context = useQuery(api.schedule.context, update ? { groupId } : "skip");
  const [now] = useState(() => berlinNow(Date.now()));
  const today = now.date;
  const [range, setRange] = useState({
    from: monday,
    to: offsetDate(monday, 6),
  });
  const { from, to } = range;
  const start = Number.isFinite(plainDay(from)) ? weekMonday(from) : monday;
  const count = Number.isFinite(plainDay(to))
    ? (plainDay(weekMonday(to)) - plainDay(start)) / 7 + 1
    : 0;
  const validRange =
    Number.isFinite(plainDay(from)) &&
    from <= to &&
    to >= today &&
    count >= 1 &&
    count <= 104 &&
    to <= "2202-12-31" &&
    start >= "1899-01-01";
  function choose(next: typeof range) {
    setRange(next);
    setSelected([]);
    setError("");
  }
  const presets = [
    {
      label: isoWeekLabel(monday).split(" ·")[0],
      from: monday,
      to: offsetDate(monday, 6),
    },
    {
      label: isoWeekLabel(offsetDate(monday, 7)).split(" ·")[0],
      from: offsetDate(monday, 7),
      to: offsetDate(monday, 13),
    },
    { label: "4 Wochen", from: monday, to: offsetDate(monday, 27) },
  ];
  const args = { groupId, monday: start, count, from, to };
  const [selected, setSelected] = useState<string[]>([]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = useQuery(
    api.schedule.previewTemplate,
    validRange && !update ? args : "skip",
  );
  const upcoming =
    count === 1 && preview?.sessions
      ? candidates(slots, start, now, preview.effects)
          .filter((row) => row.date >= from && row.date <= to)
          .sort(
            (a, b) =>
              a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
          )
      : [];
  const differences = useQuery(
    api.schedule.previewChanges,
    validRange && update ? args : "skip",
  );
  const changes = selectedChanges(differences?.rows ?? [], selected);
  const apply = useMutation(api.schedule.applyTemplate);
  const applyChanges = useMutation(api.schedule.applyChanges);
  const total = update ? changes.length : (preview?.sessions ?? 0);
  async function confirm() {
    if (busy || !validRange || !total) return;
    setBusy(true);
    let destination = start;
    try {
      if (update) {
        const first = differences?.rows.find((r) =>
          changes.some((c) => c.id === r.id),
        );
        if (first) destination = weekMonday(first.date);
        await applyChanges({
          groupId,
          revision,
          rows: changes,
        });
        toast.success(
          changes.length === 1
            ? "Termin aktualisiert"
            : changes.length + " Termine aktualisiert",
        );
      } else {
        const result = await apply({
          ...args,
          revision,
        });
        destination =
          Array.from({ length: count }, (_, i) =>
            offsetDate(start, i * 7),
          ).find((day) => !preview?.skipped.includes(day)) ?? start;
        if (!result.sessions) {
          setError("Keine freien Wochen mehr. Bitte den Zeitraum prüfen.");
          return;
        }
        toast.success(
          result.sessions === 1
            ? "1 Termin angelegt"
            : result.sessions + " Termine angelegt",
        );
      }
      done(destination);
    } catch (err) {
      setError(scheduleError(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AlertDialog
      open
      onOpenChange={(v) => {
        if (!v && !busy) close();
      }}
    >
      <AlertDialogContent className="max-h-[92dvh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {update
              ? "Termine aktualisieren"
              : singleWeek
                ? "Normalwoche übernehmen"
                : "Termine aus Normalwoche"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {update
              ? "Wähle die Angaben aus der Vorlage. Uhrzeiten und Trainingspläne bleiben erhalten."
              : "Nur künftige Termine in freien Wochen werden angelegt. Bereits geplante oder bewusst geleerte Wochen bleiben unverändert."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid min-w-0 gap-3 text-sm">
          {singleWeek ? (
            <strong>
              {dateLabel(from)} – {dateLabel(to)}
            </strong>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                {(["from", "to"] as const).map((field) => (
                  <label key={field} className="grid min-w-0 gap-1 font-bold">
                    {field === "from" ? "Von" : "Bis"}
                    <Input
                      required
                      type="date"
                      min="1899-01-01"
                      max="2202-12-31"
                      value={range[field]}
                      onChange={(e) => {
                        const value = e.target.value;
                        choose(
                          field === "from" &&
                            value > to &&
                            Number.isFinite(plainDay(value))
                            ? {
                                from: value,
                                to: offsetDate(weekMonday(value), 6),
                              }
                            : { ...range, [field]: value },
                        );
                      }}
                    />
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {presets.map((p) => (
                  <Button
                    key={p.label}
                    size="sm"
                    variant="outline"
                    aria-pressed={from === p.from && to === p.to}
                    className="px-1 aria-pressed:bg-lime"
                    onClick={() => choose({ from: p.from, to: p.to })}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </>
          )}
          {!validRange && (
            <p role="alert">
              {from > to
                ? "Das Ende liegt vor dem Beginn."
                : to && to < today
                  ? "Der Zeitraum liegt in der Vergangenheit."
                  : "Bitte einen gültigen Zeitraum bis 104 Wochen wählen."}
            </p>
          )}
          {validRange && !(update ? differences : preview) && (
            <p role="status">Termine werden geprüft …</p>
          )}
          {validRange && (
            <div aria-live="polite">
              {update &&
                differences &&
                (differences.revision !== revision ? (
                  <p role="alert">Normalwoche geändert. Bitte erneut öffnen.</p>
                ) : (
                  <TemplateChanges
                    venues={context?.venues ?? []}
                    rows={differences.rows}
                    selected={selected}
                    onChange={setSelected}
                  />
                ))}
              {preview &&
                (preview.revision !== revision ? (
                  <p role="alert">Normalwoche geändert. Bitte erneut öffnen.</p>
                ) : (
                  <>
                    <EventList events={preview.effects ?? []} />
                    <EventNotices feedback={preview.feedback ?? []} />
                    {upcoming.length > 0 &&
                      upcoming.length === preview.sessions && (
                        <ul className="mb-2 divide-y divide-ink/15">
                          {upcoming.map((row) => (
                            <li
                              key={row.date + row.time}
                              className="flex items-baseline justify-between gap-2 py-1.5"
                            >
                              <strong>
                                {weekdays[plainDay(row.date) - plainDay(start)]}{" "}
                                · {row.time}
                              </strong>
                              <span>
                                {row.activity} · {row.minutes} Min.
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    <div className="rounded-md bg-paper px-3 py-2">
                      <strong>
                        {preview.sessions === 0
                          ? "Keine neuen Termine"
                          : preview.sessions === 1
                            ? "1 neuer Termin"
                            : preview.sessions + " neue Termine"}
                      </strong>
                      {count > 1 && !!preview.sessions && (
                        <span>
                          {" "}
                          ·{" "}
                          {count - preview.skipped.length === 1
                            ? "1 freie Woche"
                            : count - preview.skipped.length + " freie Wochen"}
                        </span>
                      )}
                    </div>
                    {preview.skipped.length > 0 && (
                      <p className="max-h-24 overflow-y-auto">
                        Unverändert ·{" "}
                        {preview.skipped.map(isoWeekLabel).join(", ")}
                      </p>
                    )}
                  </>
                ))}
            </div>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Abbrechen</AlertDialogCancel>
          <AlertDialogAction
            disabled={
              busy ||
              !validRange ||
              !total ||
              (update ? differences : preview)?.revision !== revision
            }
            onClick={(e) => {
              e.preventDefault();
              void confirm();
            }}
          >
            {total
              ? (total === 1 ? "1 Termin" : total + " Termine") +
                (update ? " ändern" : " anlegen")
              : update
                ? "Auswahl übernehmen"
                : "Termine anlegen"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
