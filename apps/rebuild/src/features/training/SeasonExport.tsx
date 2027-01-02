import type { SavedPlan } from "./load/snapshot";
import { offsetDate } from "./weekModel";
import { useMemo, useState } from "react";
import type { FunctionReturnType } from "convex/server";
import { useQueries, type RequestForQueries } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { labelPlanNode, type PlanNode } from "./planningModel";
import { dateLabel, weekMonday } from "./planningDates";
import { loadEnabled } from "./load/LoadCurve";
import { macroSheets } from "./load/macroSheets";

export function SeasonExport({
  season,
  nodes,
  group,
  selected,
  close,
  frozen,
}: {
  season: PlanNode;
  nodes: PlanNode[];
  group: string;
  selected: PlanNode;
  close: () => void;
  frozen?: SavedPlan;
}) {
  const macros = loadEnabled ? nodes.filter((n) => n.kind === "MACRO") : [];
  const [overview, setOverview] = useState(
    !loadEnabled || selected.kind !== "MACRO",
  );
  const [ids, setIds] = useState<string[]>(
    loadEnabled && selected.kind === "MACRO" ? [selected.id] : [],
  );
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  // Keep failed worksheet queries local so the season overview stays usable.
  const active = ids.length > 0 && !frozen;
  const queries = useMemo(
    (): RequestForQueries =>
      active
        ? {
            schedule: {
              query: api.schedule.printSchedule,
              args: {
                groupId: season.groupId,
                monday: weekMonday(season.startDate),
                end: offsetDate(weekMonday(season.endDate), 7),
              },
            },
          }
        : {},
    [active, season.groupId, season.startDate, season.endDate],
  );
  const result:
    FunctionReturnType<typeof api.schedule.printSchedule> | Error | undefined =
    useQueries(queries).schedule;
  const failed = result instanceof Error;
  const data = failed ? undefined : result;
  const sheets = frozen
    ? frozen.macros.filter((m) => ids.includes(m.id)).flatMap((m) => m.sheets)
    : data
      ? macros
          .filter((m) => ids.includes(m.id))
          .flatMap((m) => macroSheets(season, nodes, m, data))
      : [];
  const pages =
    (overview
      ? Math.max(
          1,
          Math.ceil(nodes.filter((n) => n.kind === "MACRO").length / 4),
        )
      : 0) + sheets.length;
  const loading = active && !result;
  async function save() {
    setBusy(true);
    setFailure(undefined);
    let step = "PDF-Modul laden";
    try {
      const { downloadSeason } = await import("./seasonPdf");
      step = "PDF erstellen";
      await downloadSeason(
        group + " - " + labelPlanNode(season, nodes),
        overview,
        group,
        sheets,
        (next) => {
          step = next;
        },
      );
      close();
    } catch (error) {
      console.error("Saison-PDF", error);
      setFailure(
        step.endsWith("laden")
          ? "Der PDF-Export konnte nicht geladen werden. Bitte prüfe die Verbindung und lade die Seite neu."
          : "Fehler beim Schritt „" + step + "“. Bitte versuche es erneut.",
      );
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <DialogContent
        className="max-h-[92dvh] overflow-y-auto"
        showCloseButton={!busy}
      >
        <DialogHeader>
          <DialogTitle>PDF zusammenstellen</DialogTitle>
          <DialogDescription>
            {group} · {labelPlanNode(season, nodes)} · A4 quer
          </DialogDescription>
        </DialogHeader>
        <fieldset
          disabled={busy}
          onChange={() => setFailure(undefined)}
          className="space-y-3 text-sm"
        >
          <label className="flex items-center gap-3 rounded-lg border border-ink/15 p-3 font-semibold">
            <input
              type="checkbox"
              className="size-4"
              checked={overview}
              onChange={(e) => setOverview(e.target.checked)}
            />
            Saisonübersicht
          </label>
          {!!macros.length && (
            <div>
              <div className="flex items-center justify-between">
                <b>Arbeitsbögen</b>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setFailure(undefined);
                    setIds(
                      ids.length === macros.length
                        ? []
                        : macros.map((m) => m.id),
                    );
                  }}
                >
                  {ids.length === macros.length
                    ? "Keine auswählen"
                    : "Alle auswählen"}
                </Button>
              </div>
              <p className="mb-2 text-xs text-ink-soft">
                Geplante Wochen enthalten nur konkrete Termine. Offene Wochen
                folgen der Normalwoche mit Sonderwochen und Sperren.
              </p>
              <div className="divide-y divide-ink/10 rounded-lg border border-ink/15">
                {macros.map((m, i) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center gap-3 p-3"
                  >
                    <input
                      type="checkbox"
                      className="size-4"
                      checked={ids.includes(m.id)}
                      onChange={(e) =>
                        setIds(
                          e.target.checked
                            ? [...ids, m.id]
                            : ids.filter((id) => id !== m.id),
                        )
                      }
                    />
                    <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-2">
                      <strong>Makrozyklus {i + 1}</strong>
                      <span className="text-xs text-ink-soft">
                        {dateLabel(m.startDate)} – {dateLabel(m.endDate)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </fieldset>
        {sheets.length > 0 &&
          !sheets.some((sheet) =>
            sheet.weeks.some((w) => w.sessions.length),
          ) && (
            <p className="text-sm">
              Die Auswahl enthält keine Wassertermine. Der Belastungsverlauf
              bleibt sichtbar.
            </p>
          )}
        {sheets.length > 0 && !sheets[0]?.reference && (
          <p className="text-sm">
            Ohne Referenzumfang erscheinen Streckenbereiche statt
            Wiederholungszahlen.
          </p>
        )}
        {failed && (
          <p role="alert" className="text-sm">
            Wochenplanung konnte nicht geladen werden. Wähle die Arbeitsbögen
            ab, um nur die Saisonübersicht zu drucken, oder öffne den Dialog
            erneut.
          </p>
        )}
        {failure && (
          <div role="alert" className="text-sm">
            <p>{failure}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => window.location.reload()}
            >
              Seite neu laden
            </Button>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={close}>
            Abbrechen
          </Button>
          <Button disabled={busy || failed || loading || !pages} onClick={save}>
            {busy
              ? "PDF wird erstellt …"
              : failed
                ? "Arbeitsbögen nicht verfügbar"
                : loading
                  ? "Lade Wochenplanung …"
                  : "PDF erstellen" +
                    (pages
                      ? " · " + pages + (pages === 1 ? " Seite" : " Seiten")
                      : "")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
