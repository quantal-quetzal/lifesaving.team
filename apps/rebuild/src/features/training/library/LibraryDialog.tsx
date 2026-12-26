import { cycleContext } from "./cycleContext";
import { Proposal } from "./Proposal";
import { methods } from "../catalog";
import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { Session } from "../weekModel";
import { parseBundle, mergeBundle, maxBytes, type Entry } from "./contract";
import { choices, describe } from "./selection";
import starter from "./basis.json";

const labels = {
  block: "Baustein",
  structure: "Struktur",
  history: "Historie",
  preference: "Präferenz",
};
const origin = {
  observed: "Beobachtet",
  derived: "Abgeleitet",
  manual: "Manuell",
};
type Props = {
  groupId: Id<"trainingGroups">;
  close: () => void;
  picker?: { session: Session; insert: (line: string) => void };
};
export default function LibraryDialog({ groupId, close, picker }: Props) {
  const context = useQuery(api.schedule.context, { groupId });
  const nodes = useQuery(
    api.training.listPlanNodes,
    picker ? { groupId } : "skip",
  );
  const cycle =
    picker && nodes ? cycleContext(nodes, picker.session.date) : undefined;
  const result = useQuery(api.library.read, { groupId });
  const update = useMutation(api.library.update);
  const library = useMemo(
    () => (result ? parseBundle(result.bundle) : null),
    [result],
  );
  const [manage, setManage] = useState(!picker);
  const [importing, setImporting] = useState<{
    json: string;
    revision: number;
    stats: ReturnType<typeof mergeBundle>;
  } | null>(null);
  const [editing, setEditing] = useState<{
    entry: Entry;
    title: string;
    revision: number;
    remove: boolean;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  function prepare(json: string) {
    if (!result || !library || !context) return;
    try {
      const incoming = parseBundle(json);
      for (const entry of incoming.entries)
        if (entry.kind === "block") {
          const unknown = entry.equipment.find(
            (id) => !Object.hasOwn(context.catalog.all, id),
          );
          if (unknown)
            throw Error("Material gehört nicht zur Organisation · " + unknown);
        }
      const stats = mergeBundle(library, incoming);
      setImporting({ json, revision: result.revision, stats });
      setMessage("");
    } catch (e) {
      setImporting(null);
      setMessage(e instanceof Error ? e.message : "Datei prüfen.");
    }
  }
  async function submit() {
    setBusy(true);
    try {
      if (importing)
        await update({
          groupId,
          revision: importing.revision,
          action: { kind: "import", json: importing.json },
        });
      else if (editing)
        await update({
          groupId,
          revision: editing.revision,
          action: editing.remove
            ? { kind: "remove", id: editing.entry.id }
            : { kind: "rename", title: editing.title, id: editing.entry.id },
        });
      setImporting(null);
      setEditing(null);
      setMessage("");
      setSearch("");
      if (picker) setManage(false);
    } catch (e) {
      setMessage(
        String(e).includes("CONFLICT")
          ? "Bibliothek geändert. Bitte erneut öffnen."
          : e instanceof ConvexError
            ? String(e.data)
            : "Änderung konnte nicht gespeichert werden.",
      );
    } finally {
      setBusy(false);
    }
  }
  const filter = (s: string) => s.toLowerCase().includes(search.toLowerCase());
  const suggestions =
    picker && library
      ? choices(library, picker.session, context).filter((c) => filter(c.label))
      : [];
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !busy) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] min-w-0 overflow-y-auto p-4 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {manage ? "Meine Bibliothek" : "Baustein einfügen"}
          </DialogTitle>
          <DialogDescription>
            Persönlich für diese Trainingsgruppe
          </DialogDescription>
        </DialogHeader>
        {!result || !library || !context ? (
          <p role="status">Bibliothek wird geladen …</p>
        ) : importing ? (
          <div className="space-y-3 text-sm">
            <strong>Import prüfen</strong>
            <p>
              {importing.stats.added} neu · {importing.stats.unchanged}{" "}
              unverändert · {importing.stats.conflicts.length} Konflikte
            </p>
            {importing.stats.conflicts.length > 0 && (
              <p className="break-all">
                Bestehende Einträge bleiben erhalten ·{" "}
                {importing.stats.conflicts.join(", ")}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setImporting(null)}
              >
                Abbrechen
              </Button>
              <Button
                size="sm"
                disabled={busy || !importing.stats.added}
                onClick={() => void submit()}
              >
                Importieren
              </Button>
            </div>
          </div>
        ) : editing ? (
          <div className="space-y-3">
            {editing.remove ? (
              <p>
                „{editing.entry.title}“ aus der Bibliothek löschen? Gespeicherte
                Trainingspläne bleiben erhalten.
              </p>
            ) : (
              <label>
                Name
                <Input
                  maxLength={120}
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                />
              </label>
            )}
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  setMessage("");
                }}
              >
                Abbrechen
              </Button>
              <Button
                size="sm"
                disabled={busy || !editing.title.trim()}
                variant={editing.remove ? "destructive" : "default"}
                onClick={() => void submit()}
              >
                {editing.remove ? "Löschen" : "Speichern"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {picker && (
              <Button
                size="sm"
                variant="outline"
                className="justify-self-start"
                onClick={() => {
                  setManage(!manage);
                  setSearch("");
                  setMessage("");
                }}
              >
                {manage ? "Zur Auswahl" : "Bibliothek verwalten"}
              </Button>
            )}
            {(manage || !library.entries.length) && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => prepare(JSON.stringify(starter))}
                >
                  Beispielbibliothek
                </Button>
                <label className="cursor-pointer rounded-md border-2 border-ink p-2 text-sm font-bold focus-within:ring-2">
                  JSON laden
                  <Input
                    className="sr-only"
                    type="file"
                    accept=".json,application/json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      if (file.size > maxBytes) {
                        setMessage("Datei zu groß (maximal 400 kB).");
                        return;
                      }
                      try {
                        prepare(await file.text());
                      } catch {
                        setMessage("Datei nicht lesbar.");
                      }
                    }}
                  />
                </label>
                {library.entries.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const link = document.createElement("a");
                      link.download = "training-v2.json";
                      link.href = URL.createObjectURL(
                        new Blob([JSON.stringify(library)], {
                          type: "application/json",
                        }),
                      );
                      link.click();
                      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                    }}
                  >
                    Exportieren
                  </Button>
                )}
              </div>
            )}
            {library.entries.length > 0 && (
              <Input
                aria-label="Bibliothek durchsuchen"
                placeholder="Suchen"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            )}
            {manage ? (
              <div className="divide-y divide-ink/15">
                {library.entries
                  .filter((e) => filter(e.title))
                  .map((entry) => (
                    <details
                      key={entry.id}
                      className="py-2 text-sm [overflow-wrap:anywhere]"
                    >
                      <summary className="cursor-pointer font-bold">
                        {entry.title} · {labels[entry.kind]}
                      </summary>
                      <p className="my-2 text-xs">
                        {origin[entry.source.origin]} · {entry.source.reference}{" "}
                        · {Math.round(entry.source.confidence * 100)} %
                      </p>
                      {entry.kind === "block" ? (
                        <ul>
                          {entry.variants.map((v) => (
                            <li key={v.id}>
                              {describe(entry, v)} · {origin[v.origin]}
                            </li>
                          ))}
                        </ul>
                      ) : entry.kind === "history" ? (
                        <>
                          <p>
                            {entry.date} · {entry.minutes} Min.
                          </p>
                          {entry.series.map((s, i) => {
                            const b = library.entries.find(
                              (e) => e.id === s.blockId,
                            );
                            const v =
                              b?.kind === "block" &&
                              b.variants.find((v) => v.id === s.variantId);
                            return b?.kind === "block" && v ? (
                              <p key={i}>{describe(b, v)}</p>
                            ) : null;
                          })}
                        </>
                      ) : entry.kind === "structure" ? (
                        entry.sections.map((s, i) => (
                          <p key={i}>
                            {s.name} · {s.blocks.join(", ")}
                          </p>
                        ))
                      ) : (
                        <p>
                          {[
                            entry.preferredMethod &&
                              methods[entry.preferredMethod],
                            entry.legacy?.preferredMethod &&
                              !entry.preferredMethod &&
                              entry.legacy.preferredMethod,
                            entry.legacy?.preferredMeters &&
                              entry.legacy.preferredMeters +
                                " m (Altwert, inaktiv)",
                            entry.weekday && "Wochentag " + entry.weekday,
                            entry.occupancy,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      <div className="mt-2 flex gap-2">
                        {[false, true].map((remove) => (
                          <Button
                            key={String(remove)}
                            variant="outline"
                            size="xs"
                            onClick={() =>
                              setEditing({
                                entry,
                                title: entry.title,
                                remove,
                                revision: result.revision,
                              })
                            }
                          >
                            {remove ? "Löschen" : "Umbenennen"}
                          </Button>
                        ))}
                      </div>
                    </details>
                  ))}
              </div>
            ) : (
              picker &&
              library.entries.length > 0 && (
                <>
                  {library.entries.some((e) => e.kind === "structure") && (
                    <Proposal
                      key={JSON.stringify([
                        result?.revision,
                        cycle,
                        context,
                        picker.session,
                      ])}
                      bundle={library}
                      cycle={cycle}
                      session={picker.session}
                      context={context}
                      insert={picker.insert}
                    />
                  )}
                  <p className="text-xs text-ink-soft">
                    Einzelserien nach Ziel und Vorlieben. Die Gesamtzeit des
                    Plans wird nicht geprüft.
                  </p>
                  <div className="divide-y divide-ink/15">
                    {!suggestions.length && <p>Keine passenden Bausteine.</p>}
                    {suggestions.map((c) => (
                      <button
                        type="button"
                        className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-lime/40 disabled:text-ink-soft disabled:hover:bg-transparent [overflow-wrap:anywhere]"
                        key={c.id}
                        disabled={!!c.conflicts.length}
                        onClick={() => picker.insert(c.label)}
                      >
                        <strong>{c.label}</strong>
                        <span className="block text-xs">
                          {[
                            c.meters + " m",
                            c.seconds === null
                              ? "Zeit unbekannt"
                              : "ca. " + Math.ceil(c.seconds / 60) + " Min.",
                            origin[c.origin],
                            ...(c.conflicts.length ? c.conflicts : c.reasons),
                          ].join(" · ")}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )
            )}
          </>
        )}
        {message && (
          <p
            role="alert"
            className="text-sm text-destructive [overflow-wrap:anywhere]"
          >
            {message}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
