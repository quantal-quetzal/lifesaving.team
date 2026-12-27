import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { WorkoutPreview } from "../WorkoutPreview";
import type { Session } from "../weekModel";
import { cycleContext } from "./cycleContext";
import { parseBundle, personalBundle, type Bundle } from "./contract";

import { comparisons } from "./history";
import { propose } from "./proposal";

// Only known variants may supply instructions. Structured imports can also
// supply a sequence when they have no separately authored template.
function proposalSource(data: Bundle, before: string): Bundle {
  if (data.entries.some((e) => e.kind === "structure")) return data;
  const templates = data.entries
    .filter((e) => e.kind === "history")
    .filter((h) => h.date < before && h.source.confidence > 0)
    .map((h) => ({
      kind: "structure" as const,
      id: "history-" + h.id,
      title: h.title,
      source: h.source,
      sections: [{ name: "Training", blocks: h.series.map((s) => s.blockId) }],
    }));
  return templates.length
    ? { ...data, entries: [...data.entries, ...templates] }
    : data;
}
export default function Proposal({
  session,
  original,
  accept,
  back,
}: {
  session: Session;
  original: string;
  accept: (text: string) => void;
  back: () => void;
}) {
  const groupId = session.groupId;
  const context = useQuery(api.schedule.context, { groupId });
  const nodes = useQuery(api.training.listPlanNodes, { groupId });
  const library = useQuery(api.library.read, { groupId });
  const history = useQuery(api.schedule.proposalHistory, {
    groupId,
    id: session._id,
  });
  const [alternatives, setAlternatives] = useState<{
    source: unknown;
    texts: string[];
  }>();
  const prepared = useMemo(() => {
    if (!nodes || !library || !context || !history) return;
    const imported = personalBundle(parseBundle(library.bundle));
    const legacy = proposalSource(imported, history.before);
    const bundle = {
      ...legacy,
      entries: [...legacy.entries, ...history.archive.entries],
    };
    return {
      context,
      scores: history.archive.scores,
      recent: history.plans[0]?.plan,
      bundle,
      cycle: cycleContext(nodes, session.date),
      examples: comparisons(bundle, session, nodes, history),
    };
  }, [context, nodes, library, history, session]);
  const seen = useMemo(
    () =>
      alternatives?.source === prepared && alternatives
        ? alternatives.texts
        : [],
    [prepared, alternatives],
  );
  const result = useMemo(() => {
    if (!prepared) return;
    const generate = (skip: string[]) =>
      propose(
        prepared.bundle,
        session,
        prepared.context,
        undefined,
        undefined,
        prepared.cycle,
        prepared.examples,
        [original.trim(), ...skip],
        prepared.scores,
        prepared.recent,
      );
    const candidate = generate(seen);
    const current = "text" in candidate ? candidate.text : undefined;
    return { current, more: current && "text" in generate([...seen, current]) };
  }, [prepared, session, original, seen]);
  const text = result?.current;
  return (
    <>
      {!result ? (
        <p role="status">Vorschlag wird erstellt …</p>
      ) : text ? (
        <WorkoutPreview text={text} />
      ) : (
        <p role="status">
          {prepared?.cycle.blocked
            ? "An diesem Tag ist kein Training möglich."
            : !history?.archive.hasData && !prepared?.bundle.entries.length
              ? "Importiere zuerst eigene Pläne im Trainingsarchiv."
              : "Für diesen Termin ist kein passender Vorschlag verfügbar."}
        </p>
      )}
      <DialogFooter className="flex-row flex-wrap gap-1">
        <Button size="sm" variant="ghost" onClick={back}>
          Zurück
        </Button>
        {text && result?.more && (
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setAlternatives({ source: prepared, texts: [...seen, text] })
            }
          >
            Neuer Vorschlag
          </Button>
        )}
        {text && (
          <Button size="sm" onClick={() => accept(text)}>
            Übernehmen
          </Button>
        )}
      </DialogFooter>
    </>
  );
}
