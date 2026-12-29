import { nanoid } from "nanoid";
import { useState } from "react";
import { useQuery } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { PickOne } from "./ResourceFields";
import { SessionDialog } from "./SessionDialog";
import { weekdays, overlaps, type Slot } from "./weekModel";
import {
  competitions,
  periods,
  eventLabels,
  eventEffect,
  availabilityLabels,
  loadLabels,
  type SeasonEvent,
} from "./seasonEvents";

function SpecialWeek({
  week,
  change,
  groupId,
}: {
  week: Slot[];
  change: (rows: Slot[]) => void;
  groupId: Id<"trainingGroups">;
}) {
  const [editing, set] = useState<Slot | "new" | null>(null);
  const context = useQuery(
    api.schedule.context,
    editing ? { groupId } : "skip",
  );
  return (
    <div className="grid gap-1">
      {week.map((s) => (
        <div key={s.id} className="flex items-center justify-between">
          <Button variant="ghost" size="xs" onClick={() => set(s)}>
            {weekdays[s.weekday - 1]} · {s.time} · {s.minutes} Min.
          </Button>
          <Button
            variant="ghost"
            size="xs"
            aria-label="Zeitfenster entfernen"
            onClick={() => change(week.filter((w) => w !== s))}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button size="sm" variant="outline" onClick={() => set("new")}>
        <Plus />
        Zeitfenster
      </Button>
      {!week.length && (
        <p role="alert">Zeitfenster hinzufügen oder „Kein Training“ wählen.</p>
      )}
      {editing && context && (
        <SessionDialog
          trainers={context.trainers}
          template
          venues={context.venues}
          initial={
            editing === "new"
              ? {
                  trainerId: context.leadTrainerId,
                  day: "1",
                  minutes: 60,
                  time: "18:00",
                  activity: "Wasser",
                  location: "",
                }
              : { ...editing, day: String(editing.weekday) }
          }
          editing={editing !== "new"}
          close={() => set(null)}
          save={async ({ day, ...data }) => {
            const next = {
              ...data,
              id: editing === "new" ? nanoid() : editing.id,
              weekday: Number(day),
            };
            const others = week.filter((s) => s !== editing);
            if (
              others.some(
                (s) => s.weekday === next.weekday && overlaps(next, s),
              )
            )
              throw Error("OVERLAP");
            change(
              [...others, next].sort(
                (a, b) => a.weekday - b.weekday || a.time.localeCompare(b.time),
              ),
            );
          }}
        />
      )}
    </div>
  );
}
const categories = Object.fromEntries(
  Object.entries(competitions).map(([id, name]) => [id, id + " · " + name]),
);
export function EventEditor({
  highlightsOnly = false,
  events,
  change,
  groupId,
}: {
  highlightsOnly?: boolean;
  events: SeasonEvent[];
  change: (events: SeasonEvent[]) => void;
  groupId: Id<"trainingGroups">;
}) {
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="font-bold text-sm">
        {highlightsOnly ? "Saisonhighlights" : "Saisonereignisse"}
      </legend>
      <ol className="space-y-2">
        {events.map((e, i) => {
          const period = e.kind in periods;
          function update(patch: Partial<SeasonEvent>) {
            change(
              events.map((item, k) => (k === i ? { ...item, ...patch } : item)),
            );
          }
          return (
            <li
              key={i}
              className="grid min-w-0 gap-2 rounded border border-ink/15 bg-paper/50 p-2 text-xs"
            >
              <div className="flex gap-2 items-center">
                <div className="min-w-0 flex-1">
                  {highlightsOnly ? (
                    <strong>Hauptwettkampf {i + 1}</strong>
                  ) : (
                    <PickOne
                      label={period ? "Vorlage" : "Kategorie"}
                      options={period ? periods : categories}
                      value={e.kind}
                      change={(kind) => {
                        const type = kind as SeasonEvent["kind"];
                        update({
                          kind: type,
                          load:
                            type === "B"
                              ? "reduce"
                              : period
                                ? e.load
                                : undefined,
                          ...(period
                            ? {
                                availability:
                                  type === "break" ? "none" : undefined,
                              }
                            : {}),
                        });
                      }}
                    />
                  )}
                </div>
                {(!highlightsOnly || events.length > 1) && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={
                      (e.title ||
                        (e.kind === "A"
                          ? "Hauptwettkampf " + (i + 1)
                          : eventLabels[e.kind])) + " entfernen"
                    }
                    onClick={() => change(events.filter((_, k) => k !== i))}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="min-w-0">
                  Name
                  <Input
                    className="h-8 px-1.5"
                    placeholder="Optional"
                    maxLength={255}
                    value={e.title}
                    onChange={(ev) => update({ title: ev.target.value })}
                  />
                </label>
                <label className="min-w-0">
                  Datum
                  <Input
                    className="h-8 px-1.5"
                    type="date"
                    value={e.date}
                    onChange={(ev) => update({ date: ev.target.value })}
                  />
                </label>
              </div>
              {!highlightsOnly && (
                <details>
                  <summary className="cursor-pointer font-bold">
                    {e.endDate
                      ? "Bis " +
                        e.endDate.split("-").reverse().join(".") +
                        " · "
                      : ""}
                    {eventEffect(e)} · Details
                  </summary>
                  <div className="grid gap-2 pt-2">
                    <label>
                      Bis (optional)
                      <Input
                        type="date"
                        min={e.date}
                        value={e.endDate ?? ""}
                        onChange={(ev) =>
                          update({ endDate: ev.target.value || undefined })
                        }
                      />
                    </label>
                    {e.kind === "B" && (
                      <label className="flex items-center gap-2">
                        <Checkbox
                          checked={e.load === "reduce"}
                          onCheckedChange={(v) =>
                            update({ load: v ? "reduce" : undefined })
                          }
                        />
                        Belastung reduzieren
                      </label>
                    )}
                    {period && (
                      <>
                        <PickOne
                          label="Verfügbarkeit"
                          options={{
                            normal: "Wie üblich",
                            ...availabilityLabels,
                          }}
                          value={e.availability ?? "normal"}
                          change={(v) =>
                            update({
                              availability:
                                v === "normal"
                                  ? undefined
                                  : (v as SeasonEvent["availability"]),
                            })
                          }
                        />
                        <PickOne
                          label="Belastung"
                          options={{ normal: "Wie geplant", ...loadLabels }}
                          value={e.load ?? "normal"}
                          change={(v) =>
                            update({
                              load:
                                v === "normal"
                                  ? undefined
                                  : (v as SeasonEvent["load"]),
                            })
                          }
                        />
                        <label className="flex gap-2 items-center">
                          <Checkbox
                            checked={!!e.week}
                            onCheckedChange={(v) =>
                              update({ week: v ? [] : undefined })
                            }
                          />
                          Abweichende Normalwoche
                        </label>
                        {e.week && (
                          <>
                            <p>
                              Ersetzt im Zeitraum alle regulären Zeitfenster.
                            </p>
                            <SpecialWeek
                              week={e.week}
                              change={(week) => update({ week })}
                              groupId={groupId}
                            />
                          </>
                        )}
                      </>
                    )}
                  </div>
                </details>
              )}
            </li>
          );
        })}
      </ol>
      <div className="flex gap-1 flex-wrap">
        {(["A", "holidays"] as const)
          .filter((k) => !highlightsOnly || k === "A")
          .map((kind) => (
            <Button
              key={kind}
              size="sm"
              variant="outline"
              onClick={() => change([...events, { kind, date: "", title: "" }])}
            >
              <Plus />
              {highlightsOnly
                ? "Highlight hinzufügen"
                : kind === "A"
                  ? "Wettkampf"
                  : "Zeitraum"}
            </Button>
          ))}
      </div>
    </fieldset>
  );
}
