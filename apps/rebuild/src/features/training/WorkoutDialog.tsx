import { lazy, Suspense, useState, useRef } from "react";
import { useMutation } from "convex/react";
import MarkdownIt from "markdown-it";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { api } from "../../../convex/_generated/api";
import { scheduleError, type Session } from "./weekModel";
import { dateLabel } from "./planningDates";
import { applyMarkdownEdit, continueMarkdownLine } from "./markdownEditing";

const LibraryDialog = lazy(() => import("./library/LibraryDialog"));
const markdown = new MarkdownIt({
  html: false,
  breaks: true,
  linkify: false,
}).disable("image");
export default function WorkoutDialog({
  session,
  close,
}: {
  session: Session;
  close: () => void;
}) {
  const save = useMutation(api.schedule.savePlan);
  const [library, setLibrary] = useState(false);
  const [editing, setEditing] = useState(!session.plan);
  const [preview, setPreview] = useState(false);
  const [text, setText] = useState(session.plan);
  const [confirm, setConfirm] = useState<"delete" | "discard" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  function cancel() {
    if (busy) return;
    if (text !== session.plan) setConfirm("discard");
    else close();
  }
  async function submit(plan: string) {
    setBusy(true);
    try {
      await save({
        groupId: session.groupId,
        id: session._id,
        revision: session.revision,
        plan,
      });
      toast.success(
        plan ? "Trainingsplan gespeichert" : "Trainingsplan gelöscht",
      );
      close();
    } catch (err) {
      setBusy(false);
      setError(scheduleError(err));
    }
  }
  function insert(prefix: string, placeholder: string, suffix = "") {
    const el = field.current;
    if (!el) return;
    const start = el.selectionStart,
      end = el.selectionEnd;
    const content = text.slice(start, end) || placeholder;
    setText(text.slice(0, start) + prefix + content + suffix + text.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(
        start + prefix.length,
        start + prefix.length + content.length,
      );
    });
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) cancel();
      }}
    >
      <DialogContent className="max-h-[92dvh] overflow-y-auto p-4 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle>
            {session.activity} · {dateLabel(session.date)}
          </DialogTitle>
          <DialogDescription>
            {session.time} Uhr · {session.minutes} Min.{" "}
            {session.location && " · " + session.location}
          </DialogDescription>
        </DialogHeader>
        {library && (
          <Suspense fallback={<p role="status">Bibliothek wird geladen …</p>}>
            <LibraryDialog
              groupId={session.groupId}
              close={() => setLibrary(false)}
              picker={{
                session,
                insert: (line) => {
                  const pos = field.current?.selectionEnd ?? text.length;
                  const before = text.slice(0, pos),
                    after = text.slice(pos);
                  const next =
                    before +
                    (before && !before.endsWith("\n") ? "\n" : "") +
                    line;
                  const value =
                    next +
                    (after && !after.startsWith("\n") ? "\n" : "") +
                    after;
                  setLibrary(false);
                  if (value.length > 20000) {
                    setError("Zu wenig Platz im Trainingsplan.");
                    return;
                  }
                  setText(value);
                  requestAnimationFrame(() => {
                    field.current?.focus();
                    field.current?.setSelectionRange(next.length, next.length);
                  });
                },
              }}
            />
          </Suspense>
        )}
        {editing && (
          <div className="flex flex-wrap gap-1">
            {!preview && (
              <>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => insert("## ", "Abschnitt")}
                >
                  Überschrift
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => insert("**", "Text", "**")}
                >
                  Fett
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => insert("- ", "Übung")}
                >
                  Liste
                </Button>
                {session.activity === "Wasser" && (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setLibrary(true)}
                  >
                    Bausteine
                  </Button>
                )}
              </>
            )}
            <Button
              size="xs"
              className="ml-auto"
              variant="ghost"
              onClick={() => setPreview(!preview)}
            >
              {preview ? "Schreiben" : "Vorschau"}
            </Button>
          </div>
        )}
        {editing && !preview ? (
          <Textarea
            ref={field}
            aria-label="Trainingsplan"
            autoFocus
            maxLength={20000}
            className="min-h-64 resize-y leading-relaxed"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing)
                return;
              if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                if (!busy && text.trim()) void submit(text);
                return;
              }
              if (event.shiftKey || event.altKey) return;
              const el = event.currentTarget;
              const change = continueMarkdownLine(
                text,
                el.selectionStart,
                el.selectionEnd,
              );
              if (change) {
                event.preventDefault();
                applyMarkdownEdit(el, change, setText);
              }
            }}
          />
        ) : (
          <article
            aria-label="Trainingsplan"
            className="min-h-32 min-w-0 overflow-auto leading-relaxed [overflow-wrap:anywhere] [&_p]:mb-3 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_h1]:text-xl [&_h2]:text-lg [&_h1]:font-black [&_h2]:font-black [&_h3]:font-bold [&_th]:border [&_td]:border [&_td]:p-2 [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: markdown.render(text) }}
          />
        )}
        {error && <p role="alert">{error}</p>}
        <DialogFooter className="flex-row flex-wrap">
          {editing ? (
            <>
              <Button variant="outline" disabled={busy} onClick={cancel}>
                Abbrechen
              </Button>
              <Button
                disabled={busy || !text.trim() || text === session.plan}
                onClick={() => void submit(text)}
              >
                Speichern
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                className="mr-auto text-destructive"
                onClick={() => setConfirm("delete")}
              >
                Plan löschen
              </Button>
              <Button onClick={() => setEditing(true)}>Bearbeiten</Button>
            </>
          )}
        </DialogFooter>
        <AlertDialog
          open={!!confirm}
          onOpenChange={(open) => {
            if (!open) setConfirm(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirm === "delete"
                  ? "Trainingsplan löschen?"
                  : "Änderungen verwerfen?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {confirm === "delete"
                  ? "Der Trainingstermin bleibt bestehen."
                  : "Ungespeicherter Text geht verloren."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Abbrechen</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() =>
                  confirm === "delete" ? void submit("") : close()
                }
              >
                {confirm === "delete" ? "Löschen" : "Verwerfen"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
