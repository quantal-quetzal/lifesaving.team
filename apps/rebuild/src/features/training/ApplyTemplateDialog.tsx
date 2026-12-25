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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { TemplateChanges } from "./TemplateChanges";
import { dateLabel, isoWeekLabel, plainDay, weekMonday } from "./planningDates";
import { labelPlanNode } from "./planningModel";
import {
  offsetDate,
  berlinNow,
  scheduleError,
  selectedChanges,
} from "./weekModel";

export function ApplyTemplateDialog({
  groupId,
  monday,
  initialUpdate = false,
  phase,
  revision,
  close,
  done,
}: {
  groupId: Id<"trainingGroups">;
  monday: string;
  initialUpdate?: boolean;
  phase?: string;
  revision: number;
  close: () => void;
  done: (start: string) => void;
}) {
  const context = useQuery(api.schedule.context, { groupId });
  const nodes = useQuery(api.training.listPlanNodes, { groupId }) ?? [];
  const [today] = useState(() => berlinNow(Date.now()).date);
  const [choice, setChoice] = useState(phase ?? "week");
  const [custom, setCustom] = useState({
    from: monday,
    to: offsetDate(monday, 6),
  });
  const options = [
    {
      id: "week",
      title: isoWeekLabel(monday),
      from: monday,
      to: offsetDate(monday, 6),
    },
    ...nodes
      .filter((n) => n.kind !== "MICRO" && n.endDate >= today)
      .sort(
        (a, b) =>
          a.startDate.localeCompare(b.startDate) ||
          b.endDate.localeCompare(a.endDate),
      )
      .map((n) => ({
        id: n.id,
        title:
          (n.kind === "MESO" && n.mesocycleType ? "Meso · " : "") +
          labelPlanNode(n, nodes),
        from: n.startDate,
        to: n.endDate,
      })),
  ];
  const range =
    choice === "custom" ? custom : options.find((o) => o.id === choice);
  const from = range?.from ?? "",
    to = range?.to ?? "";
  const start = from ? weekMonday(from) : monday;
  const count = to ? (plainDay(weekMonday(to)) - plainDay(start)) / 7 + 1 : 0;
  const validRange =
    !!from &&
    from <= to &&
    to >= today &&
    count <= 104 &&
    to <= "2202-12-31" &&
    start >= "1899-01-01";
  const args = { groupId, monday: start, count, from, to };
  const [selected, setSelected] = useState<string[]>([]);
  const [update, setUpdate] = useState(initialUpdate);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = useQuery(
    api.schedule.previewTemplate,
    validRange && !update ? args : "skip",
  );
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
    try {
      if (update) {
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
        toast.success(
          result.sessions +
            " Termine angelegt · " +
            result.skipped +
            " Wochen übersprungen",
        );
      }

      done(start < weekMonday(today) ? weekMonday(today) : start);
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
          <AlertDialogTitle>Normalwoche anwenden</AlertDialogTitle>
          <AlertDialogDescription>
            {update
              ? "Nur ausgewählte Angaben ändern sich. Zeiten und Trainingspläne bleiben erhalten."
              : "Nur freie Wochen werden befüllt. Vergangene Termine bleiben frei."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid min-w-0 gap-3 text-sm">
          <div className="grid min-w-0 gap-1">
            <span className="font-bold">Zeitraum</span>
            <Select
              value={choice}
              onValueChange={(v) => {
                if (v === "custom" && range) setCustom({ from, to });
                setChoice(v);
                setSelected([]);
                setError("");
              }}
            >
              <SelectTrigger aria-label="Zeitraum" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.title}
                    {o.id !== "week" && " · " + dateLabel(o.from)}
                  </SelectItem>
                ))}
                <SelectItem value="custom">Eigener Zeitraum</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {choice === "custom" && (
            <div className="grid grid-cols-2 gap-2">
              {(["from", "to"] as const).map((field) => (
                <label key={field} className="grid min-w-0 gap-1 font-bold">
                  {field === "from" ? "Von" : "Bis"}
                  <Input
                    type="date"
                    min="1899-01-01"
                    max="2202-12-31"
                    value={custom[field]}
                    onChange={(e) => {
                      setCustom({ ...custom, [field]: e.target.value });
                      setSelected([]);
                    }}
                  />
                </label>
              ))}
            </div>
          )}
          {validRange ? (
            <p>
              {dateLabel(from)} – {dateLabel(to)} ·{" "}
              {count === 1 ? "1 Woche" : count + " Wochen"}
            </p>
          ) : (
            <p role="alert">
              Zeitraum mit künftigem oder heutigem Ende und maximal 104 Wochen
              wählen.
            </p>
          )}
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

          {validRange && (
            <div aria-live="polite">
              {update &&
                differences &&
                (differences.revision !== revision ? (
                  <p role="alert">Normalwoche geändert. Bitte erneut öffnen.</p>
                ) : (
                  <TemplateChanges
                    names={context?.catalog.all}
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
                    <strong>
                      {preview.sessions === 1
                        ? "1 neuer Termin"
                        : preview.sessions + " neue Termine"}
                    </strong>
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
            {total === 1 ? "1 Termin" : total + " Termine"}{" "}
            {update ? "ändern" : "anlegen"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
