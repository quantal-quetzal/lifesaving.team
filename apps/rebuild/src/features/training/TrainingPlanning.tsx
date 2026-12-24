import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { ChevronRight, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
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
  plainDate,
  plainDay,
} from "@/features/training/planningDates";
import { PlanningTimeline } from "@/features/training/PlanningTimeline";
import { MacroPlanningWizard } from "@/features/training/MacroPlanningWizard";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const day = plainDay;
const asDate = plainDate;
const kindOrder: Record<PlanKind, number> = {
  SEASON: 0,
  MACRO: 1,
  MESO: 2,
  MICRO: 3,
};
const nextKind: Partial<Record<PlanKind, PlanKind>> = {
  SEASON: "MACRO",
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
  groupYear,
  selectedPlanId,
  onSelectionChange,
  planningWizard,
  planningWizardStep,
  onPlanningWizardChange,
}: {
  groupId: string;
  groupYear: number;
  selectedPlanId: string | undefined;
  onSelectionChange: (planId: string | undefined) => void;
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
  const savePlanNode = useMutation(api.training.savePlanNode);
  const deletePlanNode = useMutation(api.training.deletePlanNode);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlanNode | null>(null);
  const ordered = useMemo(() => {
    const source = nodes ?? [];
    const result: PlanNode[] = [];
    const visit = (node: PlanNode) => {
      result.push(node);
      source
        .filter((child) => child.parentId === node.id)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .forEach(visit);
    };
    source
      .filter((node) => node.kind === "SEASON")
      .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind])
      .forEach(visit);
    return result;
  }, [nodes]);
  const season = ordered.find((node) => node.kind === "SEASON");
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
  function createChild() {
    if (!selected || !childKind) return;
    const startDate = selected.startDate;
    let endDate = selected.endDate;
    if (childKind === "MACRO")
      endDate = asDate(Math.min(day(startDate) + 83, day(endDate)));
    if (childKind === "MESO")
      endDate = asDate(Math.min(day(startDate) + 27, day(endDate)));
    if (childKind === "MICRO") {
      const start = new Date(`${startDate}T00:00:00Z`);
      start.setUTCDate(start.getUTCDate() + ((8 - start.getUTCDay()) % 7));
      const monday = start.toISOString().slice(0, 10);
      endDate = asDate(day(monday) + 6);
      if (endDate > selected.endDate) {
        toast.error(
          "Der Mesozyklus muss eine vollständige Planwoche enthalten.",
        );
        return;
      }
      setDraft({
        parentId: selected.id,
        kind: childKind,
        startDate: monday,
        endDate,
      });
      return;
    }
    setDraft({ parentId: selected.id, kind: childKind, startDate, endDate });
  }

  async function saveDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    try {
      const nodeId = await savePlanNode({
        groupId: groupId as Id<"trainingGroups">,
        ...draft,
      });
      setDraft(null);
      onSelectionChange(nodeId);
      toast.success(`${labels[draft.kind]} gespeichert`);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      const message = code.includes("PLAN_SIBLING_OVERLAP")
        ? "Der Zeitraum überschneidet sich mit einem anderen Zyklus auf dieser Ebene."
        : code.includes("PLAN_HAS_CHILD_OUTSIDE_RANGE")
          ? "Der Zeitraum kann nicht verkürzt werden, solange ein Unterzyklus außerhalb liegt."
          : code.includes("PLAN_CHANGED_SINCE_OPEN")
            ? "Die Planung wurde zwischenzeitlich geändert. Bitte erneut öffnen."
            : code.includes("OUTSIDE_PARENT")
              ? "Der Zeitraum muss innerhalb des übergeordneten Zyklus liegen."
              : code.includes("MICRO_MUST")
                ? "Eine Planwoche läuft von Montag bis Sonntag."
                : "Planungszeitraum konnte nicht gespeichert werden.";
      toast.error(message);
    }
  }

  if (planningWizard === "periodization") {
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
        step={planningWizardStep ?? "setup"}
        onStepChange={(step) =>
          onPlanningWizardChange("periodization", step, season.id)
        }
        onClose={() => onPlanningWizardChange(undefined, undefined, season.id)}
      />
    );
  }

  return (
    <PageSection
      id="training-group-planning"
      title="Planung"
      actions={
        season && (
          <span className="text-sm font-semibold text-ink-soft">
            {dateLabel(season.startDate)} – {dateLabel(season.endDate)}
          </span>
        )
      }
    >
      <ContentPanel padded={false}>
        {!nodes ? (
          <p className="p-5 text-sm text-ink-soft" role="status">
            Planung wird geladen …
          </p>
        ) : !season ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-ink-soft">
              Für diese Gruppe ist noch keine Saison angelegt.
            </p>
            <Button
              onClick={() =>
                setDraft({
                  parentId: null,
                  kind: "SEASON",
                  startDate: `${groupYear}-01-01`,
                  endDate: `${groupYear}-12-31`,
                })
              }
            >
              <Plus aria-hidden="true" /> Saison anlegen
            </Button>
          </div>
        ) : (
          <div className="grid min-h-[420px] lg:grid-cols-[250px_minmax(0,1fr)]">
            <nav
              aria-label="Planungshierarchie"
              className="border-b-2 border-ink/15 p-3 lg:border-b-0 lg:border-r-2"
            >
              <div className="mb-2 flex items-center justify-between px-2 py-1">
                <span className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                  {ordered.length} Planungen
                </span>
              </div>
              <ol className="space-y-1">
                {ordered.map((node) => {
                  const depth = kindOrder[node.kind];
                  return (
                    <li key={node.id}>
                      <button
                        type="button"
                        aria-current={
                          selected?.id === node.id ? "page" : undefined
                        }
                        onClick={() => onSelectionChange(node.id)}
                        className={`flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-left text-sm font-semibold hover:bg-lime/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${selected?.id === node.id ? "bg-lime" : ""}`}
                        style={{ paddingLeft: `${8 + depth * 14}px` }}
                      >
                        <ChevronRight
                          aria-hidden="true"
                          className="size-3 shrink-0"
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {labelPlanNode(node, ordered)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            <section
              className="min-w-0 p-4 sm:p-6"
              aria-labelledby="planning-detail-title"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wide text-ink-soft">
                    {lineage
                      .map((node) => labelPlanNode(node, ordered))
                      .join(" / ")}
                  </p>
                  <h3 id="planning-detail-title" className="text-xl font-black">
                    {selected ? labelPlanNode(selected, ordered) : "Saison"}
                  </h3>
                  {selected && (
                    <p className="mt-1 text-sm font-semibold text-ink-soft">
                      {dateLabel(selected.startDate)} –{" "}
                      {dateLabel(selected.endDate)}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {selected?.kind === "SEASON" && (
                    <Button
                      size="sm"
                      onClick={() =>
                        onPlanningWizardChange(
                          "periodization",
                          "setup",
                          season?.id,
                        )
                      }
                    >
                      <Sparkles aria-hidden="true" /> Saison periodisieren
                    </Button>
                  )}
                  {selected && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setDraft({
                          nodeId: selected.id,
                          expectedUpdatedAt: selected.updatedAt,
                          parentId: selected.parentId,
                          kind: selected.kind,
                          startDate: selected.startDate,
                          endDate: selected.endDate,
                        })
                      }
                    >
                      <Pencil aria-hidden="true" /> Bearbeiten
                    </Button>
                  )}
                  {selected && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${labelPlanNode(selected, ordered)} löschen`}
                      title="Zyklus löschen"
                      onClick={() => setDeleteTarget(selected)}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  )}
                  {childKind && selected?.kind !== "SEASON" && (
                    <Button size="sm" onClick={createChild}>
                      <Plus aria-hidden="true" />
                      {labels[childKind]}
                    </Button>
                  )}
                </div>
              </div>
              <PlanningTimeline
                selected={selected}
                children={children}
                nodes={ordered}
                onSelect={onSelectionChange}
              />
              {children.length > 0 && (
                <div className="mt-6">
                  <h4 className="mb-2 text-sm font-extrabold">
                    {labels[children[0]!.kind]} · {children.length}
                  </h4>
                  <ul className="divide-y divide-ink/15">
                    {children.map((node) => (
                      <li
                        key={node.id}
                        className="flex items-center gap-3 py-3"
                      >
                        <button
                          type="button"
                          className="min-w-0 flex-1 text-left"
                          onClick={() => onSelectionChange(node.id)}
                        >
                          <span className="block font-bold">
                            {labelPlanNode(node, ordered)}
                            {node.highlightDate &&
                              ` · ${season?.highlights?.find((item) => item.date === node.highlightDate)?.title || "Hauptwettkampf"} am ${dateLabel(node.highlightDate)}`}
                          </span>
                          <span className="text-sm text-ink-soft">
                            {dateLabel(node.startDate)} –{" "}
                            {dateLabel(node.endDate)}
                          </span>
                        </button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${labelPlanNode(node, ordered)} bearbeiten`}
                          onClick={() =>
                            setDraft({
                              nodeId: node.id,
                              expectedUpdatedAt: node.updatedAt,
                              parentId: node.parentId,
                              kind: node.kind,
                              startDate: node.startDate,
                              endDate: node.endDate,
                            })
                          }
                        >
                          <Pencil aria-hidden="true" className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${labelPlanNode(node, ordered)} löschen`}
                          onClick={() => setDeleteTarget(node)}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        )}
      </ContentPanel>
      <PlanningDialogs
        draft={draft}
        onDraftChange={setDraft}
        onSave={saveDraft}
        removesHighlight={Boolean(deleteTarget?.highlightDate)}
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
                  error.message.includes("PLAN_CHANGED_SINCE_OPEN")
                  ? "Die Planung wurde zwischenzeitlich geändert. Bitte erneut öffnen."
                  : "Planung konnte nicht gelöscht werden.",
              ),
            );
        }}
      />
    </PageSection>
  );
}
