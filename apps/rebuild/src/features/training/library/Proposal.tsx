import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { WorkoutPreview } from "../WorkoutPreview";
import type { Session } from "../weekModel";
import { cycleContext } from "./cycleContext";
import { parseBundle, type Bundle } from "./contract";
import baseline from "./basis.json";
import { comparisons } from "./history";
import { propose } from "./proposal";

const starter = parseBundle(JSON.stringify(baseline));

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
    : starter;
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
    const imported = parseBundle(library.bundle);
    const bundle = proposalSource(imported, history.before);
    return {
      context,
      bundle,
      cycle: cycleContext(nodes, session.date),
      examples: comparisons(
        imported.entries.length ? imported : bundle,
        session,
        nodes,
        history,
      ),
    };
  }, [context, nodes, library, history, session]);
  const seen = useMemo(
    () =>
      alternatives?.source === prepared && alternatives
        ? alternatives.texts
        : [],
    [prepared, alternatives],
  );
  const result = useMemo(
    () =>
      prepared &&
      propose(
        prepared.bundle,
        session,
        prepared.context,
        undefined,
        undefined,
        prepared.cycle,
        prepared.examples,
        [original.trim(), ...seen],
      ),
    [prepared, session, original, seen],
  );
  const current = result && "text" in result ? result.text : undefined;
  const text = current ?? seen.at(-1);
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
            : "Für diesen Termin ist kein passender Vorschlag verfügbar."}
        </p>
      )}
      {result && !current && text && (
        <p role="status" className="text-sm">
          Kein weiterer passender Vorschlag.
        </p>
      )}
      <DialogFooter className="flex-row flex-wrap gap-1">
        <Button size="sm" variant="ghost" onClick={back}>
          Zurück
        </Button>
        {current && (
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setAlternatives({ source: prepared, texts: [...seen, current] })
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
