import { focusLabels } from "./catalog";
import { Proposal } from "./load/Proposal";
import { loadEnabled } from "./load/LoadCurve";
import { WeekLoad } from "./load/WeekLoad";
import { availableSlots, distribute } from "./load/week";
import { profileAt, meters } from "./load/model";
import { nanoid } from "nanoid";
import { EventList, EventNotices } from "./EventStrip";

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
  offsetDate,
  berlinNow,
  missingSessions,
  scheduleError,
  type Session,
  cleanSlot,
  type Slot,
  type Timing,
} from "./weekModel";
import { trainerName } from "../organizations/trainers";
import { SessionDialog } from "./SessionDialog";

const WorkoutPreview = lazy(() =>
  import("./WorkoutPreview").then((m) => ({ default: m.WorkoutPreview })),
);
const Planned = lazy(() => import("./load/Planned"));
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
  | {
      kind: "reset" | "fill";
      expected: { id: Session["_id"]; revision: number }[];
      monday: string;
    }
  | { kind: "delete"; row: Row }
  | { kind: "apply"; update?: boolean };
export function TrainingWeek({
  groupName,
  groupId,
  monday,
  template,
  change,
}: {
  groupName: string;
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
  const nodes = useQuery(
    api.training.listPlanNodes,
    loadEnabled && !template ? { groupId } : "skip",
  );
  const data = useQuery(api.schedule.week, { groupId, monday });
  const next = useQuery(
    api.schedule.upcoming,
    template ? "skip" : { groupId, ...now },
  );
  const saveTemplate = useMutation(api.schedule.saveTemplate);

  const saveSession = useMutation(api.schedule.saveSession);
  const revise = useMutation(api.schedule.reviseWeek);
  const remove = useMutation(api.schedule.deleteSession);

  const [plan, setPlan] = useState<Session | null>(null);
  const [dialog, setDialog] = useState<
    (Action & { revision: number; slots: Slot[] }) | null
  >(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = weekMonday(now.date);
  if (!data || !context) return <p role="status">Woche wird geladen …</p>;
  const profile = nodes && profileAt(nodes, monday);
  const available = availableSlots(data, monday, { date: monday, time: "" });
  const week = profile
    ? distribute(
        profile,
        available.slots.map((s) => ({
          ...s,
          poolMeters:
            s.poolMeters ??
            context.venues.find((v) => v._id === s.venueId)?.poolMeters,
        })),
        data.events,
        data.referenceVolume,
      )
    : undefined;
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
  const saveSlots = async (slots: Slot[]) => {
    if (!dialog) return;
    await saveTemplate({
      groupId,
      revision: dialog.revision,
      slots: slots.map(cleanSlot),
    });
  };
  async function confirm() {
    if (!dialog || busy) return;
    setBusy(true);
    try {
      if (dialog.kind === "reset" || dialog.kind === "fill") {
        await revise({
          groupId,
          monday: dialog.monday,
          mode: dialog.kind,
          expected: dialog.expected,
          revision: dialog.revision,
        });
      } else if (item) {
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
  const missing = missingSessions(
    data.slots,
    monday,
    now,
    data.events,
    data.sessions,
  );
  const locked = data.sessions.some(
    (s) =>
      s.plan.trim() ||
      s.date < now.date ||
      (s.date === now.date && s.time <= now.time),
  );
  const reviseAction = (kind: "reset" | "fill") =>
    open({
      kind,
      monday,
      expected: data.sessions.map((s) => ({ id: s._id, revision: s.revision })),
    });
  const reset = dialog?.kind === "reset",
    fill = dialog?.kind === "fill";
  const confirmTitle = reset
    ? "Auf Normalwoche zurücksetzen?"
    : fill
      ? "Fehlende Termine ergänzen?"
      : template
        ? "Zeitfenster löschen?"
        : "Training löschen?";
  const applyButton = (
    <Button size="sm" onClick={() => open({ kind: "apply" })}>
      {template ? "Termine anlegen" : "Normalwoche übernehmen"}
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
                  location:
                    context.venues.find((v) => v._id === next.venueId)?.name ??
                    next.location,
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
          (!template || !!rows.length) && (
            <Button
              size="sm"
              variant={template ? "outline" : "default"}
              onClick={() => open({ kind: "edit" })}
            >
              <Plus aria-hidden />
              {template ? "Zeitfenster" : "Training"}
            </Button>
          )
        }
      >
        {template && (
          <p className="text-sm text-ink-soft">
            {rows.length
              ? "Die Vorlage gilt für die ganze Gruppe. Änderungen lassen bestehende Termine unverändert."
              : "In der Normalwoche legst du fest, wann die Gruppe regelmäßig trainiert. Danach wählst du, für welche Wochen Termine entstehen."}
          </p>
        )}
        <ContentPanel padded={false}>
          {(!template || !!rows.length) && (
            <div className="flex flex-wrap justify-between gap-1 border-b border-ink/15 bg-paper/60 px-4 py-3 text-sm font-bold">
              <span>
                {template
                  ? "Wöchentlich"
                  : dateLabel(monday) +
                    " – " +
                    dateLabel(offsetDate(monday, 6))}
              </span>
              <span>
                {rows.length === 1 ? "1 Einheit" : rows.length + " Einheiten"} ·{" "}
                {Math.floor(total / 60)}:{String(total % 60).padStart(2, "0")}{" "}
                Std.
              </span>
            </div>
          )}
          {!template && (
            <>
              {week && profile && (
                <WeekLoad
                  groupName={groupName}
                  monday={monday}
                  profile={profile}
                  week={week}
                  provisional={available.provisional}
                />
              )}
              {week &&
                data.sessions.some(
                  (s) => s.activity === "Wasser" && s.plan,
                ) && (
                  <Suspense fallback={null}>
                    <div className="text-sm px-4 py-1">
                      <Planned
                        plans={data.sessions
                          .filter((s) => s.activity === "Wasser")
                          .map((s) => s.plan)}
                      />
                    </div>
                  </Suspense>
                )}
              <EventList events={data.events} />
              <EventNotices feedback={data.feedback} />
            </>
          )}
          {rows.length === 0 && (
            <div className="space-y-3 p-5 text-sm text-ink-soft">
              {template ? (
                <Button size="sm" onClick={() => open({ kind: "edit" })}>
                  <Plus aria-hidden />
                  Erstes Zeitfenster
                </Button>
              ) : (
                <>
                  <p>
                    {data.protectedWeek
                      ? "Diese Woche bleibt bei der Übernahme frei."
                      : "Noch keine Trainings geplant."}
                  </p>
                  {!data.protectedWeek &&
                    monday >= current &&
                    (data.slots.length ||
                    data.events.some((e) => e.week?.length) ? (
                      applyButton
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => change(monday, true)}
                      >
                        Normalwoche einrichten
                      </Button>
                    ))}
                </>
              )}
            </div>
          )}
          <ul className="divide-y divide-ink/15">
            {rows.map((row) => {
              const session = isSession(row) ? row : null;
              const rec =
                session &&
                week?.sessions.find((s) => s.slot.id === session._id);
              const index = isSession(row)
                ? plainDay(row.date) - plainDay(monday)
                : row.weekday - 1;
              const venue = context.venues.find((v) => v._id === row.venueId);
              const location = venue?.name ?? row.location;
              const length =
                row.activity === "Wasser"
                  ? (row.poolMeters ?? venue?.poolMeters)
                  : undefined;
              const day =
                weekdays[index] +
                (session ? ", " + dateLabel(session.date) : "");
              return (
                <li
                  key={isSession(row) ? row._id : row.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-4 py-3 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
                >
                  <div className="contents">
                    <div>
                      <strong className="[overflow-wrap:anywhere]">
                        {day}
                      </strong>
                      <p className="text-ink-soft">
                        {row.time} Uhr · {row.minutes} Min.
                      </p>
                    </div>
                    <div className="col-span-2 row-start-2 min-w-0 [overflow-wrap:anywhere] sm:col-span-1 sm:row-auto">
                      <strong>{row.activity}</strong>
                      {row.trainerId && (
                        <span> · {trainer(row.trainerId)}</span>
                      )}
                      <p className="text-ink-soft">
                        {[
                          location,
                          length && length + "-m-Bahn",
                          row.lanes !== undefined &&
                            (row.lanes === 1
                              ? "1 Bahn"
                              : row.lanes + " Bahnen"),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {!!row.focuses?.length && (
                        <div className="my-1 flex flex-wrap gap-1">
                          {row.focuses.map((k) => (
                            <span
                              key={k}
                              className="rounded-full bg-ink/10 px-2 py-0.5 text-xs"
                            >
                              {focusLabels[k]}
                            </span>
                          ))}
                        </div>
                      )}
                      {rec && <Proposal rec={rec} />}
                      {!rec &&
                        loadEnabled &&
                        session?.activity === "Wasser" &&
                        session.goalMeters && (
                          <p className="text-xs">
                            Ziel {meters(session.goalMeters)}
                          </p>
                        )}
                      {row.objective && row.objective !== rec?.label && (
                        <p className="font-medium">{row.objective}</p>
                      )}
                    </div>
                  </div>
                  <div className="col-start-2 row-start-1 ml-auto flex items-center gap-1 sm:col-start-3">
                    {template && (
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={day + " " + row.time + " bearbeiten"}
                        onClick={() => open({ kind: "edit", row })}
                      >
                        <Pencil aria-hidden />
                      </Button>
                    )}
                    <RowActionsMenu
                      label={"Aktionen für " + day + " " + row.time}
                    >
                      {!template && (
                        <DropdownMenuItem
                          onSelect={() => open({ kind: "edit", row })}
                        >
                          <Pencil />
                          Bearbeiten
                        </DropdownMenuItem>
                      )}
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
                            location,
                          })
                        }
                      >
                        {session.plan ? "Plan bearbeiten" : "Plan schreiben"}
                      </Button>
                    )}
                  </div>
                  {session?.plan && (
                    <div className="col-span-full min-w-0 mt-2 border-t border-ink/15 pt-2">
                      <Suspense
                        fallback={<p role="status">Plan wird geladen …</p>}
                      >
                        <WorkoutPreview text={session.plan} />
                      </Suspense>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </ContentPanel>
      </PageSection>
      {!template &&
        monday >= current &&
        (data.protectedWeek || rows.length > 0) && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            {locked ? (
              <span className="text-xs text-ink-soft">
                Kein Zurücksetzen bei begonnenen Terminen oder gespeicherten
                Trainingsplänen.
              </span>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => reviseAction("reset")}
              >
                Auf Normalwoche zurücksetzen
              </Button>
            )}
            {!!missing.length && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => reviseAction("fill")}
              >
                Fehlende Termine ergänzen ({missing.length})
              </Button>
            )}
          </div>
        )}
      {template && rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => open({ kind: "apply", update: true })}
          >
            Termine aktualisieren
          </Button>
          {applyButton}
        </div>
      )}
      {dialog && (dialog.kind === "edit" || dialog.kind === "copy") && (
        <SessionDialog
          trainers={context.trainers}
          venues={context.venues}
          template={template}
          templateSlots={
            template
              ? dialog.slots.filter(
                  (s) =>
                    dialog.kind !== "edit" ||
                    !item ||
                    isSession(item) ||
                    item.id !== s.id,
                )
              : undefined
          }
          initial={{
            activity: item?.activity ?? defaults.activity,
            location: item?.location ?? defaults.location,
            minutes: item?.minutes ?? defaults.minutes,
            time: item?.time ?? defaults.time,
            trainerId: item ? item.trainerId : context.leadTrainerId,
            venueId: item?.venueId,
            lanes: item?.lanes,
            poolMeters: item?.poolMeters,
            objective: item?.objective,
            focuses: item?.focuses,
            goalMeters:
              item && isSession(item) && dialog.kind === "edit"
                ? item.goalMeters
                : undefined,
            day: initialDay,
          }}
          editing={!!item && dialog.kind === "edit"}
          close={close}
          save={async ({ day, goalMeters, ...timing }, days) => {
            if (template) {
              const edited =
                item && !isSession(item) && dialog.kind === "edit"
                  ? item.id
                  : undefined;
              await saveSlots([
                ...dialog.slots.filter((s) => s.id !== edited),
                ...days.map((weekday) => ({
                  ...timing,
                  id: edited ?? nanoid(),
                  weekday,
                })),
              ]);
            } else {
              const existing =
                item && isSession(item) && dialog.kind === "edit"
                  ? { id: item._id, revision: item.revision }
                  : undefined;
              await saveSession({
                groupId,
                existing,
                date: day,
                goalMeters,
                ...timing,
              });
              change(weekMonday(day), false);
            }
          }}
        />
      )}
      {dialog?.kind === "apply" && (
        <ApplyTemplateDialog
          groupId={groupId}
          monday={monday < current ? current : monday}
          update={dialog.update ?? false}
          singleWeek={!template}
          slots={dialog.slots}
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
                  {reset
                    ? "Alle konkreten Termine dieser Woche samt individuellen Änderungen werden gelöscht. Die Vorschau folgt wieder der Normalwoche einschließlich Sonderwochen und Sperren."
                    : fill
                      ? "Nur freie, künftige Termine werden angelegt. Bestehende Termine und Pläne bleiben erhalten. Auch zuvor entfernte Termine können wieder erscheinen."
                      : template
                        ? "Bestehende Trainingstermine bleiben erhalten."
                        : "Der Termin und sein Trainingsplan werden gelöscht."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              {error && <p role="alert">{error}</p>}
              <AlertDialogFooter>
                <AlertDialogCancel disabled={busy}>Abbrechen</AlertDialogCancel>
                <AlertDialogAction
                  disabled={busy}
                  variant={fill ? "default" : "destructive"}
                  onClick={(e) => {
                    e.preventDefault();
                    void confirm();
                  }}
                >
                  {reset ? "Zurücksetzen" : fill ? "Ergänzen" : "Löschen"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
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
            recommendation={week?.sessions.find((s) => s.slot.id === plan._id)}
            session={plan}
            close={() => setPlan(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
