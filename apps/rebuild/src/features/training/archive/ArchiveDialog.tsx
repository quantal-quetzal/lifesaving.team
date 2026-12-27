import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Download, Upload, Trash2 } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  archiveBytes,
  parseJsonl,
  previewImport,
  totalMeters,
  type ImportedSession,
} from "./contract";
import { materials } from "../catalog";

type Preview = { name: string; revision: number; jsonl: string } & ReturnType<
  typeof previewImport
>;
const label = (s: ImportedSession) => s.title ?? s.source?.reference ?? s.id;
function Plan({ session }: { session: ImportedSession }) {
  return (
    <div className="grid gap-2 text-sm">
      {session.context && (
        <small className="text-ink-soft">
          {[
            session.context.poolMeters &&
              session.context.poolMeters + "-m-Bahn",
            session.context.ageMin &&
              session.context.ageMax &&
              (session.context.ageMin === session.context.ageMax
                ? session.context.ageMin
                : session.context.ageMin + "–" + session.context.ageMax) +
                " Jahre",
            session.context.lanes && session.context.lanes + " Bahn(en)",
          ]
            .filter(Boolean)
            .join(" · ")}
        </small>
      )}
      {session.sections.map((section, i) => (
        <div key={i}>
          <strong>
            {section.rounds && section.rounds > 1 ? section.rounds + " × " : ""}
            {section.name}
          </strong>
          {section.sets.map((set, j) => (
            <p key={j} className="my-1">
              {set.repetitions} × {set.meters.toLocaleString("de-DE")} m{" "}
              {set.task}
              <span className="text-ink-soft">
                {[
                  set.zone && "BZ " + set.zone,
                  set.restSeconds !== undefined &&
                    "Pause " + set.restSeconds + " s",
                  set.sendoffSeconds && "Abgang " + set.sendoffSeconds + " s",
                  set.equipment === "unknown"
                    ? "Material ungeklärt"
                    : set.equipment.map((id) => materials[id]).join(", "),
                ]
                  .filter(Boolean)
                  .map((x) => " · " + x)}
              </span>
              {set.parts && (
                <span className="block pl-3 text-xs text-ink-soft">
                  {set.parts
                    .map(
                      (part) =>
                        part.meters.toLocaleString("de-DE") + " m " + part.task,
                    )
                    .join(" + ")}
                </span>
              )}
            </p>
          ))}
        </div>
      ))}
      <small className="text-ink-soft">{session.id}</small>
    </div>
  );
}
function download(lines: string[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\n") + "\n"], { type: "application/x-ndjson" }),
  );
  a.download = "trainingsarchiv.jsonl";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function ArchiveDialog({
  busy,
  lock,
}: {
  busy: boolean;
  lock: (value: boolean) => void;
}) {
  const data = useQuery(api.library.archive, {});
  const save = useMutation(api.library.changeArchive);
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Preview>();
  const [replace, setReplace] = useState(false);
  const [remove, setRemove] = useState<{
    session: ImportedSession;
    revision: number;
  }>();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [filter, search] = useState("");
  const [limit, show] = useState(25);
  const saved = useMemo(
    () =>
      data?.rows.map((r) => ({
        session: JSON.parse(r.json) as ImportedSession,
        status: "saved",
        previous: undefined,
      })) ?? [],
    [data],
  );
  const rows = preview?.rows ?? saved;
  const visible = rows.filter(({ session: s }) =>
    [s.id, label(s), s.source?.date]
      .join(" ")
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );
  const changed = preview?.changed ?? 0;
  const count = (preview?.added ?? 0) + (replace ? changed : 0);
  const stale =
    (preview ?? remove)?.revision !== undefined &&
    (preview ?? remove)?.revision !== data?.revision;
  function reset() {
    setPreview(undefined);
    setRemove(undefined);
    setError("");
    setStatus("");
    setReplace(false);
    search("");
    show(25);
  }
  async function pick(file: File) {
    if (!data || busy) return;
    reset();
    lock(true);
    try {
      if (file.size > archiveBytes)
        throw Error("Die Datei ist größer als 4 MiB.");
      const jsonl = new TextDecoder("utf-8", { fatal: true }).decode(
        await file.arrayBuffer(),
      );
      const result = previewImport(data.rows, parseJsonl(jsonl));
      result.rows.sort((a, b) => a.status.localeCompare(b.status));
      setPreview({
        ...result,
        name: file.name,
        jsonl,
        revision: data.revision,
      });
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "Bitte eine UTF-8-Datei auswählen."
          : e instanceof Error
            ? e.message
            : "Datei nicht lesbar.",
      );
    } finally {
      lock(false);
    }
  }
  async function submit() {
    if (busy || stale || (!preview && !remove)) return;
    lock(true);
    setError("");
    try {
      const n = await save(
        preview
          ? {
              revision: preview.revision,
              action: { kind: "import", jsonl: preview.jsonl, replace },
            }
          : {
              revision: remove!.revision,
              action: { kind: "remove", id: remove!.session.id },
            },
      );
      reset();
      setStatus(
        remove
          ? "Einheit gelöscht."
          : n + (n === 1 ? " Einheit" : " Einheiten") + " importiert.",
      );
    } catch (e) {
      setError(
        String(e).includes("CONFLICT")
          ? "Archiv geändert. Bitte erneut öffnen."
          : String(e).includes("4 MiB")
            ? "Archiv zu groß. Maximal 2.000 Einheiten und 4 MiB."
            : "Speichern fehlgeschlagen. Keine Änderungen übernommen.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <DialogContent showCloseButton={!busy} className="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>
          {remove
            ? "Einheit löschen?"
            : preview
              ? "Import prüfen"
              : "Trainingsarchiv"}
        </DialogTitle>
        <DialogDescription>
          {remove
            ? label(remove.session) +
              " wird aus deinem Archiv entfernt. Geplante Termine bleiben erhalten."
            : preview
              ? preview.name
              : "Dein persönliches Archiv für alle Trainingsgruppen."}
        </DialogDescription>
      </DialogHeader>
      {!data ? (
        <p role="status">Archiv wird geladen …</p>
      ) : (
        !remove && (
          <>
            {preview ? (
              <div className="grid gap-2 text-sm">
                <strong>
                  {preview.added} neu · {preview.same} unverändert · {changed}{" "}
                  geändert
                </strong>
                {changed > 0 && (
                  <label className="flex items-center gap-2">
                    <Checkbox
                      checked={replace}
                      onCheckedChange={(v) => setReplace(v === true)}
                      disabled={busy}
                    />
                    Geänderte Einträge ersetzen ({changed})
                  </label>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <input
                  hidden
                  ref={input}
                  type="file"
                  accept=".jsonl,.ndjson,application/x-ndjson"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void pick(file);
                  }}
                />
                <Button disabled={busy} onClick={() => input.current?.click()}>
                  <Upload />
                  JSONL importieren
                </Button>
                {!!saved.length && (
                  <Button
                    disabled={busy}
                    variant="outline"
                    onClick={() => download(data.rows.map((r) => r.json))}
                  >
                    <Download />
                    Exportieren
                  </Button>
                )}
              </div>
            )}
            {status && (
              <p role="status" className="text-sm">
                {status}
              </p>
            )}
            {!preview && (
              <p className="text-sm font-bold">
                {saved.length
                  ? saved.length +
                    (saved.length === 1 ? " Einheit" : " Einheiten")
                  : "Noch keine Einheiten."}
              </p>
            )}
            {rows.length > 5 && (
              <Input
                placeholder="Titel, Datum oder ID"
                aria-label="Archiv durchsuchen"
                value={filter}
                onChange={(e) => {
                  search(e.target.value);
                  show(25);
                }}
              />
            )}
            {!!rows.length && (
              <div
                className="max-h-[45dvh] divide-y overflow-y-auto overscroll-contain border-y text-sm"
                key={preview ? "preview" : "saved"}
              >
                {!visible.length && <p className="py-3">Keine Treffer.</p>}
                {visible
                  .slice(0, limit)
                  .map(({ session: s, status: kind, previous }) => (
                    <details key={s.id} className="py-2">
                      <summary className="cursor-pointer py-1 font-semibold">
                        {label(s)}
                        <span className="block pl-4 text-xs font-normal text-ink-soft">
                          {[
                            kind === "changed"
                              ? "Geändert"
                              : kind === "same"
                                ? "Unverändert"
                                : kind === "new"
                                  ? "Neu"
                                  : "",
                            s.source?.date,
                            s.context?.durationMinutes &&
                              s.context.durationMinutes + " Min.",
                            totalMeters(s).toLocaleString("de-DE") + " m",
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </summary>
                      <div className="grid gap-2 p-2">
                        {kind === "changed" && previous && (
                          <>
                            <strong>Bisher</strong>
                            <Plan session={JSON.parse(previous)} />
                            <strong>Aus der Datei</strong>
                          </>
                        )}
                        <Plan session={s} />
                        {!preview && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="justify-self-start"
                            disabled={busy}
                            onClick={() => {
                              setStatus("");
                              setError("");
                              setRemove({
                                session: s,
                                revision: data.revision,
                              });
                            }}
                          >
                            <Trash2 />
                            Löschen
                          </Button>
                        )}
                      </div>
                    </details>
                  ))}
                {visible.length > limit && (
                  <Button variant="ghost" onClick={() => show(limit + 25)}>
                    Mehr anzeigen
                  </Button>
                )}
              </div>
            )}
          </>
        )
      )}
      {(stale || error) && (
        <p role="alert" className="text-sm text-destructive">
          {stale ? "Archiv wurde geändert. Bitte Vorgang neu starten." : error}
        </p>
      )}
      {(preview || remove) && (
        <DialogFooter>
          <Button variant="outline" onClick={reset} disabled={busy}>
            {preview && !preview.added && !changed ? "Zurück" : "Abbrechen"}
          </Button>
          {(remove || count > 0) && (
            <Button
              variant={remove ? "destructive" : "default"}
              disabled={busy || stale}
              onClick={() => void submit()}
            >
              {remove ? "Endgültig löschen" : count + " importieren"}
            </Button>
          )}
        </DialogFooter>
      )}
    </DialogContent>
  );
}
