import { SnapshotControls, SavedSeason } from "./SavedSeason";
import { distanceLabel } from "./seasonPeriodization";
import { LoadCurve } from "./load/LoadCurve";
import { PickOne } from "./ResourceFields";
import { SeasonExport } from "./SeasonExport";
import { SeasonPrint } from "./SeasonPrint";
import { berlinNow } from "./weekModel";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { ChevronRight, ChevronLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
import { PlanningDialogs } from "@/features/training/PlanningDialogs";
import {
  labelPlanNode,
  planLabels as labels,
} from "@/features/training/planningModel";
import type {
  PlanDraft,
  PlanKind,
  PlanNode,
} from "@/features/training/planningModel";
import {
  dateLabel,
  weekMonday,
  duration,
  plainDate,
  plainDay,
} from "@/features/training/planningDates";
import { PlanningTimeline } from "@/features/training/PlanningTimeline";
import { MacroPlanningWizard } from "@/features/training/MacroPlanningWizard";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const day = plainDay;
const asDate = plainDate;
const nextKind: Partial<Record<PlanKind, PlanKind>> = {
  MACRO: "MESO",
  MESO: "MICRO",
};

function descendantsOf(nodes: PlanNode[], nodeId: Id<"trainingPlans">) {
  const result = new Set<Id<"trainingPlans">>([nodeId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes)
      if (node.parentId && result.has(node.parentId) && !result.has(node.id)) {
        result.add(node.id);
        changed = true;
      }
  }
  return result;
}

export function TrainingPlanning({
  groupId,
  filterYear,
  groupName,
  selectedPlanId,
  onOpenWeek,
  onSelectionChange,
  planningWizard,
  onPlanningWizardChange,
}: {
  groupId: string;
  filterYear: number;
  groupName: string;
  selectedPlanId: string | undefined;
  onOpenWeek?: (date: string) => void;
  onSelectionChange: (planId: string | undefined, year?: number) => void;
  planningWizard: "periodization" | undefined;
  planningWizardStep: "setup" | "review" | undefined;
  onPlanningWizardChange: (
    wizard: "periodization" | undefined,
    step?: "setup" | "review",
    planId?: string,
  ) => void;
}) {
  const nodes = useQuery(api.training.listPlanNodes, {
    groupId: groupId as Id<"trainingGroups">,
  });
  const [today] = useState(() => berlinNow(Date.now()).date);
  const [preview, setPreview] = useState<{
    seasonId: string;
    id: Id<"planningSnapshots">;
  }>();
  const [exportOpen, setExportOpen] = useState(false);
  const savePlanNode = useMutation(api.training.savePlanNode);
  const deletePlanNode = useMutation(api.training.deletePlanNode);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlanNode | null>(null);
  const all = useMemo(
    () =>
      [...(nodes ?? [])].sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [nodes],
  );
  const seasons = all.filter((n) => n.kind === "SEASON");
  let root = all.find((n) => n.id === selectedPlanId);
  while (root?.parentId) {
    const id = root.parentId;
    root = all.find((n) => n.id === id);
  }
  const season =
    root ??
    seasons.find(
      (n) =>
        n.startDate <= today &&
        n.endDate >= today &&
        today.startsWith(String(filterYear)),
    ) ??
    seasons.find(
      (n) =>
        n.startDate <= filterYear + "-12-31" &&
        n.endDate >= filterYear + "-01-01",
    ) ??
    seasons.at(-1);
  const ids = season && descendantsOf(all, season.id);
  const ordered = all.filter((n) => ids?.has(n.id));
  function selectSeason(
    id: string,
    range: { startDate: string; endDate: string },
  ) {
    const start = Number(range.startDate.slice(0, 4)),
      end = Number(range.endDate.slice(0, 4));
    onSelectionChange(id, Math.min(end, Math.max(start, filterYear)));
  }
  const [newStart, setNewStart] = useState<string>();
  function newSeason() {
    const end = seasons.at(-1)?.endDate;
    const first = filterYear + "-01-01";
    const earliest = end && end >= first ? asDate(day(end) + 1) : first;
    setNewStart(weekMonday(asDate(day(earliest) + 6)));
  }
  const selected = ordered.find((node) => node.id === selectedPlanId) ?? season;
  const children = selected
    ? ordered.filter((node) => node.parentId === selected.id)
    : [];
  const lineage = selected
    ? (() => {
        const path: PlanNode[] = [];
        let current: PlanNode | undefined = selected;
        while (current) {
          path.unshift(current);
          current = ordered.find((node) => node.id === current?.parentId);
        }
        return path;
      })()
    : [];
  const childKind = selected ? nextKind[selected.kind] : undefined;
  function nextDraft(): PlanDraft | null {
    if (!selected || !childKind) return null;
    let start = day(selected.startDate);
    const last = day(selected.endDate);
    for (const child of [...children, null]) {
      if (childKind === "MICRO") {
        const monday = day(weekMonday(asDate(start)));
        start = monday < start ? monday + 7 : monday;
      }
      const limit = Math.min(last, child ? day(child.startDate) - 1 : last);
      if (limit - start >= (childKind === "MICRO" ? 6 : 0)) {
        const length = childKind === "MICRO" ? 7 : 28;
        return {
          parentId: selected.id,
          kind: childKind,
          startDate: asDate(start),
          endDate: asDate(Math.min(start + length - 1, limit)),
        };
      }
      if (child) start = Math.max(start, day(child.endDate) + 1);
    }
    return null;
  }
  const available = nextDraft();
  function edit(node: PlanNode) {
    setDraft({
      nodeId: node.id,
      expectedUpdatedAt: node.updatedAt,
      parentId: node.parentId,
      kind: node.kind,
      startDate: node.startDate,
      endDate: node.endDate,
    });
  }
  function menu(node: PlanNode) {
    if (node.kind === "MACRO")
      return (
        <Button variant="outline" size="sm" onClick={() => setExportOpen(true)}>
          PDF
        </Button>
      );
    return (
      <RowActionsMenu label={"Aktionen für " + labelPlanNode(node, ordered)}>
        {node.kind === "SEASON" && (
          <DropdownMenuItem onSelect={newSeason}>
            <Plus aria-hidden />
            Saison anlegen
          </DropdownMenuItem>
        )}
        {node.kind !== "SEASON" && (
          <DropdownMenuItem onSelect={() => edit(node)}>
            <Pencil aria-hidden />
            Zeitraum bearbeiten
          </DropdownMenuItem>
        )}{" "}
        {node.id === selected?.id && (
          <DropdownMenuItem onSelect={() => setExportOpen(true)}>
            Saison als PDF
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => setDeleteTarget(node)}
        >
          <Trash2 aria-hidden />
          {labels[node.kind]} löschen
        </DropdownMenuItem>
      </RowActionsMenu>
    );
  }
  const siblings = selected
    ? ordered.filter((n) => n.kind === selected.kind)
    : [];
  const index = selected ? siblings.indexOf(selected) : -1;
  const previous = siblings[index - 1],
    next = siblings[index + 1];
  const race = season?.highlights?.find(
    (h) =>
      selected && h.date >= selected.startDate && h.date <= selected.endDate,
  );
  async function saveDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    try {
      const nodeId = await savePlanNode({
        groupId: groupId as Id<"trainingGroups">,
        ...draft,
      });
      setDraft(null);
      if (draft.kind === "SEASON") selectSeason(nodeId, draft);
      else if (!draft.nodeId) onSelectionChange(nodeId);
      toast.success(`${labels[draft.kind]} gespeichert`);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      const message = code.includes("SEASON_OVERLAP")
        ? "Die Saison überschneidet sich mit einer anderen Saison dieser Gruppe."
        : code.includes("PLAN_SIBLING_OVERLAP")
          ? "Der Zeitraum überschneidet sich mit einem anderen Zyklus auf dieser Ebene."
          : code.includes("PLAN_HAS_CHILD_OUTSIDE_RANGE")
            ? "Der Zeitraum kann nicht verkürzt werden, solange ein Unterzyklus außerhalb liegt."
            : code.includes("PLAN_CHANGED_SINCE_OPEN")
              ? "Die Planung wurde zwischenzeitlich geändert. Bitte erneut öffnen."
              : code.includes("OUTSIDE_PARENT")
                ? "Der Zeitraum muss innerhalb des übergeordneten Zyklus liegen."
                : code.includes("MICRO_MUST")
                  ? "Eine Trainingswoche läuft von Montag bis Sonntag."
                  : "Planungszeitraum konnte nicht gespeichert werden.";
      toast.error(message);
    }
  }

  if (newStart)
    return (
      <MacroPlanningWizard
        groupId={groupId}
        season={{
          kind: "SEASON",
          groupId: groupId as Id<"trainingGroups">,
          parentId: null,
          startDate: newStart,
          endDate: newStart,
          updatedAt: 0,
        }}
        existingNodes={[]}
        onClose={() => setNewStart(undefined)}
        onCreated={(id, range) => {
          setNewStart(undefined);
          selectSeason(id, range);
        }}
      />
    );
  const previewId = preview?.seasonId === season?.id ? preview?.id : undefined;
  if (
    planningWizard === "periodization" &&
    !season?.activeSnapshotId &&
    !previewId
  ) {
    if (!nodes)
      return (
        <PageSection id="training-group-planning" title="Saison periodisieren">
          <ContentPanel padded>
            <p className="text-sm text-ink-soft" role="status">
              Planung wird geladen …
            </p>
          </ContentPanel>
        </PageSection>
      );
    if (!season)
      return (
        <PageSection id="training-group-planning" title="Planung">
          <ContentPanel padded>
            <p className="text-sm">Lege zuerst eine Saison an.</p>
            <Button
              className="mt-3"
              variant="outline"
              onClick={() => onPlanningWizardChange(undefined)}
            >
              Zur Planung
            </Button>
          </ContentPanel>
        </PageSection>
      );
    return (
      <MacroPlanningWizard
        key={season.id}
        groupId={groupId}
        season={season}
        existingNodes={ordered.filter((node) => node.kind !== "SEASON")}
        onClose={() => onPlanningWizardChange(undefined, undefined, season.id)}
      />
    );
  }

  return (
    <section aria-label="Saisonplanung" className="space-y-3">
      {!nodes ? (
        <p role="status">Planung wird geladen …</p>
      ) : !season || !selected ? (
        <Button onClick={newSeason}>
          <Plus aria-hidden />
          Saison anlegen
        </Button>
      ) : (
        <>
          {seasons.length > 1 && (
            <div className="max-w-sm text-xs">
              <PickOne
                label="Saison wechseln"
                value={season.id}
                change={(id) =>
                  selectSeason(
                    id,
                    seasons.find((s) => s.id === id)!,
                  )
                }
                options={Object.fromEntries(
                  seasons.map((s) => [
                    s.id,
                    dateLabel(s.startDate) + " – " + dateLabel(s.endDate),
                  ]),
                )}
              />
            </div>
          )}
          {(previewId ?? season.activeSnapshotId) ? (
            <SavedSeason
              key={previewId ?? season.activeSnapshotId}
              season={season}
              nodes={ordered}
              id={(previewId ?? season.activeSnapshotId)!}
              onPreview={(id) =>
                setPreview(id ? { seasonId: season.id, id } : undefined)
              }
            />
          ) : (
            <>
              {lineage.length > 1 && (
                <nav
                  aria-label="Planungspfad"
                  className="flex flex-wrap items-center gap-1 text-sm"
                >
                  {lineage.slice(0, -1).map((n) => (
                    <span className="flex items-center gap-1" key={n.id}>
                      <button
                        className="py-2 font-semibold underline underline-offset-4"
                        onClick={() => onSelectionChange(n.id)}
                      >
                        {labelPlanNode(n, ordered)}
                      </button>
                      <ChevronRight aria-hidden className="size-3" />
                    </span>
                  ))}
                </nav>
              )}
              <PageSection
                id="training-group-planning"
                title={labelPlanNode(selected, ordered)}
                actions={
                  <>
                    {siblings.length > 1 && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Vorheriger Zeitraum"
                          disabled={!previous}
                          onClick={() =>
                            previous && onSelectionChange(previous.id)
                          }
                        >
                          <ChevronLeft />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Nächster Zeitraum"
                          disabled={!next}
                          onClick={() => next && onSelectionChange(next.id)}
                        >
                          <ChevronRight />
                        </Button>
                      </>
                    )}
                    {selected.kind === "SEASON" && (
                      <SnapshotControls
                        key={season.id}
                        season={season}
                        nodes={ordered}
                        onPreview={(id) =>
                          setPreview(
                            id ? { seasonId: season.id, id } : undefined,
                          )
                        }
                      />
                    )}
                    {menu(selected)}
                    {selected.kind === "SEASON" ? (
                      <Button
                        size="sm"
                        onClick={() =>
                          onPlanningWizardChange(
                            "periodization",
                            "setup",
                            season.id,
                          )
                        }
                      >
                        {children.length
                          ? "Saison bearbeiten"
                          : "Saison planen"}
                      </Button>
                    ) : selected.kind === "MICRO" && onOpenWeek ? (
                      <Button
                        size="sm"
                        onClick={() => onOpenWeek(selected.startDate)}
                      >
                        Training öffnen
                      </Button>
                    ) : available ? (
                      <Button size="sm" onClick={() => setDraft(available)}>
                        <Plus aria-hidden />
                        {labels[available.kind]}
                      </Button>
                    ) : selected.kind === "MACRO" ? null : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => edit(selected)}
                      >
                        Bearbeiten
                      </Button>
                    )}
                  </>
                }
              >
                <ContentPanel padded={false}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 bg-paper/60 px-4 py-3 text-sm font-bold">
                    <span>
                      {dateLabel(selected.startDate)} –{" "}
                      {dateLabel(selected.endDate)}
                    </span>
                    <span className="text-ink-soft">
                      {duration({
                        start: selected.startDate,
                        end: selected.endDate,
                      })}
                    </span>
                    {selected.kind === "SEASON" &&
                      (season.trainingStage || season.distanceProfile) && (
                        <span>
                          {[
                            season.trainingStage,
                            distanceLabel(season.distanceProfile),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    {race && selected.kind !== "SEASON" && (
                      <span>
                        {race.title || "Hauptwettkampf"} ·{" "}
                        {dateLabel(race.date)}
                      </span>
                    )}
                  </div>
                  <LoadCurve selected={selected} nodes={ordered} />
                  <a
                    href="/trainingsplanung"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block px-4 py-2 text-xs font-semibold underline underline-offset-4"
                  >
                    Hauptserien im Simulator nachvollziehen ↗
                  </a>
                  {children.length ||
                  selected.kind === "MICRO" ||
                  (selected.kind === "SEASON" &&
                    (season.events?.length ||
                      season.holidayState ||
                      season.publicHolidayState)) ? (
                    <PlanningTimeline
                      selected={selected}
                      children={children}
                      nodes={ordered}
                      onSelect={onSelectionChange}
                      actions={menu}
                    />
                  ) : (
                    <p className="p-5 text-sm text-ink-soft">
                      {selected.kind === "SEASON"
                        ? "Noch keine Hauptwettkämpfe geplant."
                        : selected.kind === "MACRO"
                          ? "Noch keine Trainingsphasen."
                          : "Noch keine Wochen geplant."}
                    </p>
                  )}
                </ContentPanel>
              </PageSection>
            </>
          )}
        </>
      )}
      {season && !season.activeSnapshotId && !previewId && (
        <SeasonPrint groupName={groupName} season={season} nodes={ordered} />
      )}
      {exportOpen &&
        selected &&
        season &&
        !season.activeSnapshotId &&
        !previewId && (
          <SeasonExport
            season={season}
            nodes={ordered}
            group={groupName}
            selected={selected}
            close={() => setExportOpen(false)}
          />
        )}
      <PlanningDialogs
        draft={draft}
        onDraftChange={setDraft}
        onSave={saveDraft}
        descendants={
          deleteTarget ? descendantsOf(ordered, deleteTarget.id).size : 0
        }
        onDeleteCancel={() => setDeleteTarget(null)}
        onDelete={() => {
          if (!deleteTarget) return;
          void deletePlanNode({
            nodeId: deleteTarget.id,
            expectedUpdatedAt: deleteTarget.updatedAt,
          })
            .then(() => {
              setDeleteTarget(null);
              onSelectionChange(deleteTarget.parentId ?? undefined);
              toast.success("Planung gelöscht");
            })
            .catch((error) =>
              toast.error(
                error instanceof Error &&
                  error.message.includes("PLAN_HAS_SNAPSHOTS")
                  ? "Bitte zuerst die gesicherten Planungsstände entfernen."
                  : error instanceof Error &&
                      error.message.includes("PLAN_CHANGED_SINCE_OPEN")
                    ? "Die Planung wurde zwischenzeitlich geändert. Bitte erneut öffnen."
                    : "Planung konnte nicht gelöscht werden.",
              ),
            );
        }}
      />
    </section>
  );
}
