import { nanoid } from "nanoid";
import { EventList, EventNotices } from "./EventStrip";

import { GroupMaterials } from "./GroupMaterials";
import { materialLabels, type MaterialNames } from "./catalog";
import {
  resolveTrainingContext,
  preferenceLabels,
  stockLabel,
  type SlotPreference,
} from "./trainingContext";
import { lazy, Suspense, useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { ApplyTemplateDialog } from "./ApplyTemplateDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { dateLabel, isoWeekLabel, plainDay, weekMonday } from "./planningDates";
import {
  weekdays,
  occupancyLabels,
  offsetDate,
  berlinNow,
  scheduleError,
  type Session,
  type Slot,
  type Timing,
} from "./weekModel";
import { trainerName } from "../organizations/trainers";
import { SessionDialog } from "./SessionDialog";

const WorkoutDialog = lazy(() => import("./WorkoutDialog"));
type Row = Session | Slot;
const isSession = (row: Row): row is Session => "date" in row;
const defaults: Timing = {
  activity: "Wasser",
  location: "",
  minutes: 60,
  time: "18:00",
};
type Action =
  | { kind: "edit" | "copy"; row?: Row }
  | { kind: "delete"; row: Row }
  | { kind: "apply" | "clear" };
export function TrainingWeek({
  groupId,
  monday,
  template,
  change,
}: {
  groupId: Id<"trainingGroups">;
  monday: string;
  template: boolean;
  change: (monday: string, template: boolean) => void;
}) {
  const [now, setNow] = useState(() => berlinNow(Date.now()));
  useEffect(() => {
    const timer = setInterval(() => setNow(berlinNow(Date.now())), 30000);
    return () => clearInterval(timer);
  }, []);
  const context = useQuery(api.schedule.context, { groupId });
  const data = useQuery(api.schedule.week, { groupId, monday });
  const next = useQuery(
    api.schedule.upcoming,
    template ? "skip" : { groupId, ...now },
  );
  const saveTemplate = useMutation(api.schedule.saveTemplate);

  const saveSession = useMutation(api.schedule.saveSession);
  const remove = useMutation(api.schedule.deleteSession);
  const [materialSettings, showMaterials] = useState(false);

  const [plan, setPlan] = useState<Session | null>(null);
  const [dialog, setDialog] = useState<
    (Action & { revision: number; slots: Slot[] }) | null
  >(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = weekMonday(now.date);
  if (!data || !context) return <p role="status">Woche wird geladen …</p>;
  const trainer = (id?: Session["trainerId"]) => {
    const p = context.trainers.find((t) => t._id === id);
    return p && trainerName(p);
  };
  const author = (id: Session["planAuthorId"]) => {
    if (!id) return;
    const p = context.trainers.find((t) => t.userId === id);
    return p
      ? trainerName(p)
      : id === context.currentUserId
        ? "Du"
        : "Mitglied " + id.slice(-6);
  };
  const names = materialLabels(context.catalog);
  const rows: Row[] = template
    ? [...data.slots].sort(
        (a, b) => a.weekday - b.weekday || a.time.localeCompare(b.time),
      )
    : data.sessions;
  function open(action: Action) {
    if (!data) return;
    setError("");
    setDialog({ ...action, revision: data.revision, slots: data.slots });
  }
  const close = () => setDialog(null);
  const item = dialog && "row" in dialog ? dialog.row : undefined;
  const initialDay = item
    ? isSession(item)
      ? item.date
      : String(item.weekday)
    : template
      ? "1"
      : monday === current
        ? now.date
        : monday;
  const saveSlots = async (slots: Slot[], preference?: SlotPreference) => {
    if (!dialog) return;
    await saveTemplate({
      groupId,
      revision: dialog.revision,
      slots,
      preference,
    });
  };
  async function confirm() {
    if (!dialog || busy) return;
    setBusy(true);
    try {
      if (dialog.kind === "clear") await saveSlots([]);
      else if (item) {
        if (isSession(item))
          await remove({ groupId, id: item._id, revision: item.revision });
        else await saveSlots(dialog.slots.filter((s) => s.id !== item.id));
      }
      close();
    } catch (err) {
      setError(scheduleError(err));
    } finally {
      setBusy(false);
    }
  }
  const total = rows.reduce((sum, row) => sum + row.minutes, 0);
  const confirmTitle =
    dialog?.kind === "clear"
      ? "Normalwoche leeren?"
      : template
        ? "Zeitfenster löschen?"
        : "Training löschen?";
  const applyButton = (
    <Button size="sm" variant="outline" onClick={() => open({ kind: "apply" })}>
      Normalwoche anwenden
    </Button>
  );
  return (
    <div className="space-y-4">
      {!template && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Vorige Woche"
              disabled={monday < "1899-01-08"}
              onClick={() => change(offsetDate(monday, -7), false)}
            >
              <ChevronLeft />
            </Button>
            <Input
              className="w-40"
              aria-label="Woche wählen"
              type="date"
              min="1899-01-02"
              max="2202-12-31"
              value={monday}
              onChange={(e) => {
                const value = e.target.value;
                if (
                  e.target.validity.valid &&
                  value &&
                  weekMonday(value) >= "1899-01-01"
                )
                  change(weekMonday(value), false);
              }}
            />
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Nächste Woche"
              disabled={monday > "2202-12-24"}
              onClick={() => change(offsetDate(monday, 7), false)}
            >
              <ChevronRight />
            </Button>
            {monday !== current && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => change(current, false)}
              >
                Heute
              </Button>
            )}
          </div>
          {next && (
            <button
              className="text-left text-sm font-bold underline underline-offset-4"
              onClick={() => {
                change(weekMonday(next.date), false);
                setPlan({
                  ...next,
                  location: resolveTrainingContext(next, context.venues)
                    .constraints.location,
                });
              }}
            >
              Nächstes Training · {dateLabel(next.date)} · {next.time}
            </button>
          )}
        </div>
      )}
      <PageSection
        id="week"
        title={template ? "Normalwoche" : isoWeekLabel(monday)}
        actions={
          <>
            {template && (
              <RowActionsMenu label="Aktionen für Normalwoche">
                <DropdownMenuItem onSelect={() => showMaterials(true)}>
                  Material der Gruppe
                </DropdownMenuItem>
                {rows.length > 0 && (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => open({ kind: "clear" })}
                  >
                    <Trash2 />
                    Normalwoche leeren
                  </DropdownMenuItem>
                )}
              </RowActionsMenu>
            )}
            <Button size="sm" onClick={() => open({ kind: "edit" })}>
              <Plus aria-hidden />
              {template ? "Zeitfenster" : "Training"}
            </Button>
          </>
        }
      >
        <ContentPanel padded={false}>
          <div className="flex flex-wrap justify-between gap-1 border-b border-ink/15 bg-paper/60 px-4 py-3 text-sm font-bold">
            <span>
              {template
                ? "Wöchentlich"
                : dateLabel(monday) + " – " + dateLabel(offsetDate(monday, 6))}
            </span>
            <span>
              {rows.length === 1 ? "1 Einheit" : rows.length + " Einheiten"} ·{" "}
              {Math.floor(total / 60)}:{String(total % 60).padStart(2, "0")}{" "}
              Std.
            </span>
          </div>
          {!template && (
            <>
              <EventList events={data.events} />
              <EventNotices feedback={data.feedback} />
            </>
          )}
          {rows.length === 0 && (
            <div className="space-y-3 p-5 text-sm text-ink-soft">
              <p>
                {template
                  ? "Noch keine regelmäßigen Zeiten."
                  : data.protectedWeek
                    ? "Diese Woche bleibt bei der Übernahme frei."
                    : "Noch keine Trainings geplant."}
              </p>
              {!template &&
                (data.slots.length ||
                data.events.some((e) => e.week?.length) ? (
                  !data.protectedWeek && monday >= current && applyButton
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => change(monday, true)}
                  >
                    Normalwoche einrichten
                  </Button>
                ))}
            </div>
          )}
          <ul className="divide-y divide-ink/15">
            {rows.map((row) => {
              const session = isSession(row) ? row : null;
              const index = isSession(row)
                ? plainDay(row.date) - plainDay(monday)
                : row.weekday - 1;
              const resolved = resolveTrainingContext(
                {
                  ...row,
                  sourceSlot: isSession(row) ? row.sourceSlot : row.id,
                },
                context.venues,
                context.preferences,
              );
              const day =
                weekdays[index] +
                (session ? ", " + dateLabel(session.date) : "");
              return (
                <li
                  key={isSession(row) ? row._id : row.id}
                  className="flex flex-wrap items-center gap-2 px-4 py-3"
                >
                  <div className="grid min-w-0 flex-1 gap-1 text-sm sm:grid-cols-2 sm:items-center">
                    <div>
                      <strong>{day}</strong>
                      <p className="text-ink-soft">
                        {row.time} Uhr · {row.minutes} Min.
                      </p>
                    </div>
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <strong>{row.activity}</strong>
                      {row.trainerId && (
                        <span> · {trainer(row.trainerId)}</span>
                      )}
                      <p className="text-ink-soft">
                        {resolved.constraints.location}
                      </p>
                      {template && (
                        <SlotProperties
                          names={names}
                          timing={row}
                          resolved={resolved}
                        />
                      )}
                    </div>
                  </div>
                  <div className="ml-auto flex items-center gap-1">
                    <RowActionsMenu
                      label={"Aktionen für " + day + " " + row.time}
                    >
                      <DropdownMenuItem
                        onSelect={() => open({ kind: "edit", row })}
                      >
                        <Pencil />
                        Bearbeiten
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => open({ kind: "copy", row })}
                      >
                        <Copy />
                        {template ? "Zeitfenster kopieren" : "Termin kopieren"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => open({ kind: "delete", row })}
                      >
                        <Trash2 />
                        Löschen
                      </DropdownMenuItem>
                    </RowActionsMenu>
                    {session && (
                      <Button
                        size="sm"
                        variant={session.plan ? "outline" : "default"}
                        onClick={() =>
                          setPlan({
                            ...session,
                            location: resolved.constraints.location,
                          })
                        }
                      >
                        {session.plan ? "Plan lesen" : "Plan schreiben"}
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </ContentPanel>
      </PageSection>
      {rows.length > 0 &&
        (data.slots.length > 0 || data.events.some((e) => e.week?.length)) &&
        (template || monday >= current) && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-ink-soft">
              {template
                ? "Termine anlegen oder einzelne Angaben aktualisieren."
                : ""}
            </span>
            {applyButton}
          </div>
        )}
      {dialog && (dialog.kind === "edit" || dialog.kind === "copy") && (
        <SessionDialog
          trainers={context.trainers}
          catalog={context.catalog}
          venues={context.venues}
          preferences={
            item && !isSession(item)
              ? context.preferences.find((p) => p.slotId === item.id)?.values
              : undefined
          }
          template={template}
          initial={{
            activity: item?.activity ?? defaults.activity,
            location: item?.location ?? defaults.location,
            minutes: item?.minutes ?? defaults.minutes,
            time: item?.time ?? defaults.time,
            trainerId: item ? item.trainerId : context.leadTrainerId,
            venueId: item?.venueId,
            materials: item?.materials,
            lanes: item?.lanes,
            poolUnknown: item?.poolUnknown,
            targets: item?.targets,
            poolMeters: item?.poolMeters,
            occupancy: item?.occupancy,
            equipment: item?.equipment,
            preferredMeters:
              dialog.kind === "edit" ? item?.preferredMeters : undefined,
            objective: dialog.kind === "edit" ? item?.objective : undefined,
            day: initialDay,
          }}
          editing={!!item && dialog.kind === "edit"}
          close={close}
          save={async ({ day, ...timing }, values) => {
            if (template) {
              const id =
                item && !isSession(item) && dialog.kind === "edit"
                  ? item.id
                  : nanoid();
              await saveSlots(
                [
                  ...dialog.slots.filter((s) => s.id !== id),
                  { ...timing, id, weekday: Number(day) },
                ],
                { slotId: id, values },
              );
            } else {
              const existing =
                item && isSession(item) && dialog.kind === "edit"
                  ? { id: item._id, revision: item.revision }
                  : undefined;
              await saveSession({ groupId, existing, date: day, ...timing });
              change(weekMonday(day), false);
            }
          }}
        />
      )}
      {dialog?.kind === "apply" && (
        <ApplyTemplateDialog
          groupId={groupId}
          monday={monday < current ? current : monday}
          initialUpdate={!template && data.sessions.length > 0}
          revision={dialog.revision}
          close={close}
          done={(start) => {
            close();
            change(start, false);
          }}
        />
      )}
      {dialog &&
        dialog.kind !== "apply" &&
        dialog.kind !== "edit" &&
        dialog.kind !== "copy" && (
          <AlertDialog
            open
            onOpenChange={(v) => {
              if (!v && !busy) close();
            }}
          >
            <AlertDialogContent className="max-h-[92dvh] overflow-y-auto">
              <AlertDialogHeader>
                <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
                <AlertDialogDescription>
                  {dialog.kind === "clear" || template
                    ? "Bestehende Trainingstermine bleiben erhalten."
                    : "Der Termin und sein Trainingsplan werden gelöscht."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              {error && <p role="alert">{error}</p>}
              <AlertDialogFooter>
                <AlertDialogCancel disabled={busy}>Abbrechen</AlertDialogCancel>
                <AlertDialogAction
                  disabled={busy}
                  variant="destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    void confirm();
                  }}
                >
                  Löschen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      {materialSettings && (
        <GroupMaterials
          groupId={groupId}
          catalog={context.catalog}
          hidden={context.hidden}
          revision={data.revision}
          close={() => showMaterials(false)}
        />
      )}
      {plan && (
        <Suspense fallback={<p role="status">Plan wird geladen …</p>}>
          <WorkoutDialog
            details={[
              trainer(plan.trainerId),
              plan.planAuthorId && "Plan von " + author(plan.planAuthorId),
              plan.planEditorId &&
                plan.planEditorId !== plan.planAuthorId &&
                "Bearbeitet von " + author(plan.planEditorId),
            ]
              .filter(Boolean)
              .join(" · ")}
            session={plan}
            close={() => setPlan(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

function SlotProperties({
  timing: t,
  names,
  resolved,
}: {
  timing: Timing;
  names: MaterialNames;
  resolved: ReturnType<typeof resolveTrainingContext>;
}) {
  const { lanes, poolMeters } = resolved.resources;
  const values = [
    poolMeters && poolMeters + "-m-Bahn",
    t.poolUnknown && "Bahnlänge unbekannt",
    lanes !== undefined && (lanes === 1 ? "1 Bahn" : lanes + " Bahnen"),
    resolved.constraints.occupancy &&
      "Belegung " +
        occupancyLabels[resolved.constraints.occupancy].toLowerCase(),
    t.materials === undefined ? t.equipment : stockLabel(t.materials, names),
  ];
  const prefs = preferenceLabels(resolved.explicit, names);
  return (
    <>
      {values.some(Boolean) && (
        <p className="mt-1">{values.filter(Boolean).join(" · ")}</p>
      )}
      {prefs.length > 0 && (
        <p className="text-ink-soft">Bevorzugt · {prefs.join(" · ")}</p>
      )}
    </>
  );
}
