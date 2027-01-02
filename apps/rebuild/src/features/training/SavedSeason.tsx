import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { dateLabel } from "./planningDates";
import { labelPlanNode, phaseNames, type PlanNode } from "./planningModel";
import { readPlan } from "./load/snapshot";
import { describeSet } from "./load/series";
import { SeasonExport } from "./SeasonExport";
import { SeasonPrint } from "./SeasonPrint";

type SnapshotId = Id<"planningSnapshots">;
type Props = {
  season: PlanNode;
  nodes: PlanNode[];
  onPreview: (id?: SnapshotId) => void;
};
function revision({ season, nodes }: Props) {
  return {
    seasonId: season.id,
    groupId: season.groupId,
    expectedUpdatedAt: season.updatedAt,
    expectedNodes: nodes
      .filter((n) => n.id !== season.id)
      .map(({ id, updatedAt }) => ({ id, updatedAt })),
  };
}
function failed(error: unknown) {
  toast.error(
    error instanceof Error && error.message.includes("PLAN_CHANGED")
      ? "Die Planung wurde inzwischen geändert. Bitte erneut öffnen."
      : "Planungsstand konnte nicht geändert werden.",
  );
}
export function SnapshotControls(props: Props) {
  const { season, onPreview } = props;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [base, setBase] = useState(() => revision(props));
  const save = useMutation(api.training.saveSnapshot);
  const remove = useMutation(api.training.deleteSnapshot);
  const list = useQuery(
    api.training.snapshots,
    open ? { seasonId: season.id } : "skip",
  );
  return (
    <>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          setBase(revision(props));
          setOpen(true);
        }}
      >
        Planungsstände
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Planungsstände</DialogTitle>
            <DialogDescription>
              Gesicherte Stände enthalten Zyklen, Umfänge, Schwerpunkte und
              Hauptserien. Ausgearbeitete Trainings bleiben separat.
            </DialogDescription>
          </DialogHeader>
          {!season.activeSnapshotId && (
            <form
              className="grid gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!name.trim() || busy) return;
                setBusy(true);
                try {
                  await save({ ...base, name });
                  setOpen(false);
                  toast.success("Planungsstand gesichert und geschützt");
                } catch (error) {
                  failed(error);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label className="text-sm">
                Bezeichnung
                <input
                  className="mt-1 w-full rounded-md border p-2"
                  maxLength={80}
                  required
                  placeholder="z. B. Saisonbesprechung Januar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <p className="text-sm text-ink-soft">
                Der Stand wird für alle als geschützter Saisonplan aktiviert.
                Der Entwurf bleibt erhalten.
              </p>
              <Button type="submit" disabled={busy || !name.trim()}>
                Planungsstand sichern
              </Button>
            </form>
          )}
          {list === undefined ? (
            <p role="status">Laden …</p>
          ) : (
            list.map((s) => (
              <div
                key={s._id}
                className="flex flex-wrap items-center gap-2 border-t pt-3 text-sm"
              >
                <div className="min-w-0 flex-1 break-words">
                  <strong>{s.name}</strong>
                  <br />
                  {new Date(s._creationTime).toLocaleString("de-DE")}
                </div>
                {s._id === season.activeSnapshotId ? (
                  <span>Aktiv</span>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setOpen(false);
                        onPreview(s._id);
                      }}
                    >
                      Ansehen
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={async () => {
                        if (
                          !window.confirm(
                            "„" +
                              s.name +
                              "“ endgültig löschen? Der Planungsstand kann nicht wiederhergestellt werden.",
                          )
                        )
                          return;
                        setBusy(true);
                        try {
                          await remove({
                            seasonId: season.id,
                            snapshotId: s._id,
                          });
                        } catch (error) {
                          failed(error);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Löschen
                    </Button>
                  </>
                )}
              </div>
            ))
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function SavedSeason(props: Props & { id: SnapshotId }) {
  const { id, season, onPreview } = props;
  const saved = useQuery(api.training.snapshotData, {
    snapshotId: id,
    seasonId: season.id,
  });
  const plan = useMemo(
    () => (saved ? readPlan(saved.json) : undefined),
    [saved],
  );
  const change = useMutation(api.training.switchSnapshot);
  const [print, setPrint] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = id === season.activeSnapshotId;
  if (saved === null)
    return (
      <div>
        Dieser Planungsstand ist nicht mehr verfügbar.{" "}
        <Button variant="outline" onClick={() => onPreview()}>
          Zurück
        </Button>
      </div>
    );
  if (!saved || !plan) return <p role="status">Planungsstand wird geladen …</p>;
  const group = plan.group + " · " + saved.name;
  return (
    <section className="space-y-4 rounded-lg border p-4">
      <div>
        <p className="text-sm text-ink-soft">
          {active ? "Geschützter Saisonplan" : "Vorschau"} ·{" "}
          {dateLabel(plan.season.startDate)} – {dateLabel(plan.season.endDate)}
        </p>
        <h2 className="break-words text-xl font-semibold">{saved.name}</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setPrint(true)}>
          PDF erstellen
        </Button>
        {active ? (
          <SnapshotControls {...props} />
        ) : (
          <Button size="sm" variant="outline" onClick={() => onPreview()}>
            Vorschau schließen
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={async () => {
            if (
              !window.confirm(
                active
                  ? "Für alle zum bearbeitbaren Entwurf wechseln? Der gesicherte Stand bleibt erhalten."
                  : "„" +
                      saved.name +
                      "“ für alle als geschützten Saisonplan wiederherstellen? Der Entwurf bleibt erhalten.",
              )
            )
              return;
            setBusy(true);
            try {
              await change({
                ...revision(props),
                snapshotId: active ? null : id,
              });
              onPreview();
            } catch (error) {
              failed(error);
            } finally {
              setBusy(false);
            }
          }}
        >
          {active ? "Entwurf aktivieren" : "Wiederherstellen"}
        </Button>
      </div>
      {plan.macros.map((m) => {
        const macro = plan.nodes.find((n) => n.id === m.id)!;
        const race = plan.season.highlights?.find(
          (h) => h.date === macro.highlightDate,
        );
        return (
          <details key={m.id} className="border-t pt-3">
            <summary className="cursor-pointer font-semibold">
              {labelPlanNode(macro, plan.nodes)} · {dateLabel(macro.startDate)}{" "}
              – {dateLabel(macro.endDate)}
              {race && (
                <span className="block text-sm font-normal">
                  {" "}
                  {race.title || "Hauptwettkampf"} · {dateLabel(race.date)}
                </span>
              )}
            </summary>
            {m.sheets
              .filter((s) => !s.offset)
              .flatMap((s) => s.weeks)
              .map((w) => (
                <div key={w.date} className="mt-3 border-t py-2 text-sm">
                  <strong>
                    Woche ab {dateLabel(w.date)}
                    {w.p
                      ? " · " +
                        phaseNames[w.p.type] +
                        " · " +
                        Math.round(w.p.volume * 100) +
                        " %"
                      : ""}
                  </strong>
                  {!w.byTime.size && <p>Keine Wassereinheiten</p>}
                  {Array.from(w.byTime, ([key, r]) => (
                    <div
                      key={key}
                      className="mt-2 grid gap-1 md:grid-cols-[14rem_1fr]"
                    >
                      <span>
                        {dateLabel(r.slot.date)} · {r.slot.time}{" "}
                        {r.slot.focuses?.join(" · ")}
                        {r.meters !== undefined ? " · " + r.meters + " m" : ""}
                      </span>
                      <div>
                        {r.sets.map((set, i) => (
                          <p key={i}>
                            {set.label} · {describeSet(set)}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </details>
        );
      })}
      {!plan.macros.length && <p>Noch keine Makrozyklen geplant.</p>}
      <SeasonPrint groupName={group} season={plan.season} nodes={plan.nodes} />
      {print && (
        <SeasonExport
          group={group}
          selected={plan.season}
          nodes={plan.nodes}
          season={plan.season}
          frozen={plan}
          close={() => setPrint(false)}
        />
      )}
    </section>
  );
}
