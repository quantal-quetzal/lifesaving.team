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
import { toast } from "sonner";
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
  selectedChanges,
  weekdays,
  offsetDate,
  berlinNow,
  scheduleError,
  type Session,
  type Slot,
  type Timing,
} from "./weekModel";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { TemplateChanges } from "./TemplateChanges";
import { SessionDialog } from "./SessionDialog";

const LibraryDialog = lazy(() => import("./library/LibraryDialog"));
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
  const data = useQuery(api.schedule.week, { groupId, monday });
  const next = useQuery(
    api.schedule.upcoming,
    template ? "skip" : { groupId, ...now },
  );
  const saveTemplate = useMutation(api.schedule.saveTemplate);
  const apply = useMutation(api.schedule.applyTemplate);
  const saveSession = useMutation(api.schedule.saveSession);
  const remove = useMutation(api.schedule.deleteSession);
  const [library, setLibrary] = useState(false);
  const [plan, setPlan] = useState<Session | null>(null);
  const [dialog, setDialog] = useState<
    (Action & { revision: number; slots: Slot[] }) | null
  >(null);
  const [update, setUpdate] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const applyChanges = useMutation(api.schedule.applyChanges);
  const [count, setCount] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = weekMonday(now.date);
  const [start, setStart] = useState(monday);
  const validRange =
    !!start &&
    start >= current &&
    count >= 1 &&
    count <= 52 &&
    Number.isInteger(count) &&
    offsetDate(start, count * 7 - 1) <= "2202-12-31";
  const preview = useQuery(
    api.schedule.previewTemplate,
    dialog?.kind === "apply" && validRange && !update
      ? { groupId, monday: start, count }
      : "skip",
  );
  const differences = useQuery(
    api.schedule.previewChanges,
    dialog?.kind === "apply" && validRange && update
      ? { groupId, monday: start, count }
      : "skip",
  );
  const changes = selectedChanges(differences?.rows ?? [], selected);
  if (!data) return <p role="status">Woche wird geladen …</p>;
  const rows: Row[] = template
    ? [...data.slots].sort(
        (a, b) => a.weekday - b.weekday || a.time.localeCompare(b.time),
      )
    : data.sessions;
  function open(action: Action) {
    if (!data) return;
    setError("");
    setCount(1);
    setSelected([]);
    setUpdate(!template && data.sessions.length > 0);
    setStart(monday < current ? current : monday);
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
    await saveTemplate({ groupId, revision: dialog.revision, slots });
  };
  async function confirm() {
    if (!dialog || busy) return;
    setBusy(true);
    try {
      if (dialog.kind === "apply") {
        if (update) {
          await applyChanges({
            groupId,
            revision: dialog.revision,
            rows: changes,
          });
          toast.success(
            changes.length === 1
              ? "Termin aktualisiert"
              : changes.length + " Termine aktualisiert",
          );
        } else {
          const result = await apply({
            groupId,
            monday: start,
            count,
            revision: dialog.revision,
          });
          toast.success(
            result.sessions +
              " Termine angelegt · " +
              result.skipped +
              " Wochen übersprungen",
          );
        }
        change(start, false);
      } else if (dialog.kind === "clear") await saveSlots([]);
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
    dialog?.kind === "apply"
      ? "Normalwoche anwenden"
      : dialog?.kind === "clear"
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
                setPlan(next);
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
                <DropdownMenuItem onSelect={() => setLibrary(true)}>
                  Meine Bibliothek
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
                (data.slots.length ? (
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
                      <p className="text-ink-soft">{row.location}</p>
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
                        onClick={() => setPlan(session)}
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
        data.slots.length > 0 &&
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
          template={template}
          initial={{
            activity: item?.activity ?? defaults.activity,
            location: item?.location ?? defaults.location,
            minutes: item?.minutes ?? defaults.minutes,
            time: item?.time ?? defaults.time,
            poolMeters: item?.poolMeters,
            occupancy: item?.occupancy,
            equipment: item?.equipment,
            preferredMeters: item?.preferredMeters,
            objective: item?.objective,
            day: initialDay,
          }}
          editing={!!item && dialog.kind === "edit"}
          close={close}
          save={async ({ day, ...timing }) => {
            if (template) {
              const id =
                item && !isSession(item) && dialog.kind === "edit"
                  ? item.id
                  : crypto.randomUUID();
              await saveSlots([
                ...dialog.slots.filter((s) => s.id !== id),
                { ...timing, id, weekday: Number(day) },
              ]);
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
      {dialog && dialog.kind !== "edit" && dialog.kind !== "copy" && (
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
                {dialog.kind === "apply"
                  ? update
                    ? "Nur ausgewählte Angaben ändern sich. Zeiten und Trainingspläne bleiben erhalten."
                    : "Nur freie Wochen werden befüllt. Vergangene Termine bleiben frei."
                  : dialog.kind === "clear" || template
                    ? "Bestehende Trainingstermine bleiben erhalten."
                    : "Der Termin und sein Trainingsplan werden gelöscht."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {dialog.kind === "apply" && (
              <div className="grid gap-3 text-sm">
                <RadioGroup
                  aria-label="Aktion"
                  value={update ? "update" : "create"}
                  onValueChange={(v) => {
                    setUpdate(v === "update");
                    setSelected([]);
                    setError("");
                  }}
                >
                  <label className="flex items-center gap-2">
                    <RadioGroupItem value="create" />
                    Termine anlegen
                  </label>
                  <label className="flex items-center gap-2">
                    <RadioGroupItem value="update" />
                    Bestehende Termine ändern
                  </label>
                </RadioGroup>
                <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-2">
                  <label className="grid gap-1 font-bold min-w-0">
                    Startwoche
                    <Input
                      type="date"
                      min={current}
                      max="2202-12-31"
                      value={start}
                      onChange={(event) => {
                        setSelected([]);
                        setStart(
                          event.target.value
                            ? weekMonday(event.target.value)
                            : "",
                        );
                      }}
                    />
                  </label>
                  <label className="grid gap-1 font-bold">
                    Wochen
                    <Input
                      type="number"
                      min={1}
                      max={52}
                      value={count || ""}
                      onChange={(e) => {
                        setSelected([]);
                        setCount(Number(e.target.value));
                      }}
                    />
                  </label>
                </div>
                {!validRange && (
                  <p role="alert">
                    Aktuelle oder spätere Startwoche und 1 bis 52 Wochen wählen.
                  </p>
                )}
                {validRange && (
                  <div aria-live="polite">
                    <p>
                      {dateLabel(start)} –{" "}
                      {dateLabel(offsetDate(start, count * 7 - 1))}
                    </p>
                    {update &&
                      differences &&
                      (differences.revision !== dialog.revision ? (
                        <p role="alert">
                          Normalwoche geändert. Bitte erneut öffnen.
                        </p>
                      ) : (
                        <TemplateChanges
                          rows={differences.rows}
                          selected={selected}
                          onChange={setSelected}
                        />
                      ))}
                    {preview &&
                      (preview.revision !== dialog.revision ? (
                        <p role="alert">
                          Normalwoche geändert. Bitte erneut öffnen.
                        </p>
                      ) : (
                        <>
                          <strong>{preview.sessions} neue Termine</strong>
                          {preview.skipped.length > 0 && (
                            <p className="max-h-24 overflow-y-auto">
                              Übersprungen ·{" "}
                              {preview.skipped.map(isoWeekLabel).join(", ")}
                            </p>
                          )}
                        </>
                      ))}
                  </div>
                )}
              </div>
            )}
            {error && <p role="alert">{error}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>Abbrechen</AlertDialogCancel>
              <AlertDialogAction
                disabled={
                  busy ||
                  (dialog.kind === "apply" &&
                    (update
                      ? !changes.length ||
                        differences?.revision !== dialog.revision
                      : !preview?.sessions ||
                        preview.revision !== dialog.revision))
                }
                variant={dialog.kind === "apply" ? "default" : "destructive"}
                onClick={(e) => {
                  e.preventDefault();
                  void confirm();
                }}
              >
                {dialog.kind === "apply"
                  ? update
                    ? changes.length === 1
                      ? "1 Termin ändern"
                      : changes.length + " Termine ändern"
                    : "Termine anlegen"
                  : "Löschen"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      {library && (
        <Suspense fallback={<p role="status">Bibliothek wird geladen …</p>}>
          <LibraryDialog groupId={groupId} close={() => setLibrary(false)} />
        </Suspense>
      )}
      {plan && (
        <Suspense fallback={<p role="status">Plan wird geladen …</p>}>
          <WorkoutDialog session={plan} close={() => setPlan(null)} />
        </Suspense>
      )}
    </div>
  );
}
