import { focusLabels } from "./catalog";
import { Advice } from "./load/Advice";
import type { Recommendation } from "./load/week";
import { Heading2, Bold, List } from "lucide-react";
import getCaretCoordinates from "textarea-caret";
import {
  useLayoutEffect,
  useState,
  useRef,
  useDeferredValue,
  useSyncExternalStore,
} from "react";
import { useMutation } from "convex/react";
import { WorkoutPreview } from "./WorkoutPreview";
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

const wide = window.matchMedia("(min-width: 64rem)");
function subscribe(onChange: () => void) {
  wide.addEventListener("change", onChange);
  return () => wide.removeEventListener("change", onChange);
}
export default function WorkoutDialog({
  recommendation,
  details,
  session,
  close,
}: {
  recommendation?: Recommendation;
  session: Session;
  details?: string;
  close: () => void;
}) {
  const save = useMutation(api.schedule.savePlan);
  const split = useSyncExternalStore(subscribe, () => wide.matches);
  const [showPreview, setPreview] = useState(false);
  const preview = !split && showPreview;
  const [text, setText] = useState(session.plan);
  const liveText = useDeferredValue(text);
  const [confirm, setConfirm] = useState<"delete" | "discard" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const box = dialog.current;
    if (!viewport || !box) return;
    function sync() {
      if (!viewport || !box) return;
      box.style.setProperty("--visible-height", viewport.height + "px");
      box.style.setProperty(
        "--visible-center",
        viewport.offsetTop + viewport.height / 2 + "px",
      );
      box.dataset.compact = String(viewport.height < 520);
    }
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, []);
  useLayoutEffect(() => {
    const input = field.current;
    if (!input) return;
    const resize = new ResizeObserver(() => {
      if (input !== document.activeElement) return;
      const position =
        input.selectionDirection === "backward"
          ? input.selectionStart
          : input.selectionEnd;
      const { top, height } = getCaretCoordinates(input, position);
      if (top < input.scrollTop) input.scrollTop = Math.max(0, top - 8);
      else if (top + height + 8 > input.scrollTop + input.clientHeight)
        input.scrollTop = top + height + 8 - input.clientHeight;
    });
    resize.observe(input);
    return () => resize.disconnect();
  }, [preview]);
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
      <DialogContent
        ref={dialog}
        data-writing={!preview}
        className="workout-dialog max-h-[92dvh] overflow-y-auto p-4 sm:max-w-2xl sm:p-6 lg:w-[95vw] lg:max-w-7xl"
      >
        <DialogHeader>
          <DialogTitle>
            {session.activity} · {dateLabel(session.date)}
          </DialogTitle>
          <DialogDescription>
            {session.time} Uhr · {session.minutes} Min.{" "}
            {session.location && " · " + session.location}
            {!!session.focuses?.length && (
              <strong className="block text-ink">
                {session.focuses.map((k) => focusLabels[k]).join(" · ")}
              </strong>
            )}
            {session.objective && (
              <strong className="block text-ink [overflow-wrap:anywhere]">
                {session.objective}
              </strong>
            )}
            {details && (
              <span className="block [overflow-wrap:anywhere]">{details}</span>
            )}
          </DialogDescription>
          {recommendation && <Advice rec={recommendation} text={liveText} />}
        </DialogHeader>
        <div className="workout-tools flex flex-wrap gap-1 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-5 lg:items-center">
          {!preview && (
            <div className="flex items-center gap-1">
              <span className="mr-auto hidden lg:inline text-sm font-bold">
                Markdown
              </span>
              <Button
                size="xs"
                variant="outline"
                onClick={() => insert("## ", "Abschnitt")}
              >
                <span className="workout-format">Überschrift</span>
                <Heading2 aria-hidden className="workout-format-icon" />
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => insert("**", "Text", "**")}
              >
                <span className="workout-format">Fett</span>
                <Bold aria-hidden className="workout-format-icon" />
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => insert("- ", "Übung")}
              >
                <span className="workout-format">Liste</span>
                <List aria-hidden className="workout-format-icon" />
              </Button>
            </div>
          )}
          {split ? (
            <span className="text-sm font-bold">Vorschau</span>
          ) : (
            <Button
              size="xs"
              className="ml-auto"
              variant="ghost"
              onClick={() => setPreview(!preview)}
            >
              {preview ? "Schreiben" : "Vorschau"}
            </Button>
          )}
        </div>
        <div className="grid min-w-0 min-h-0 grid-rows-[minmax(0,1fr)] grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-5">
          {!preview && (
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
          )}
          {(split || preview) && (
            <div className="min-w-0 lg:overflow-y-auto lg:overscroll-contain lg:rounded-md lg:bg-paper lg:p-4">
              {liveText.trim() ? (
                <WorkoutPreview text={liveText} />
              ) : (
                <p className="text-sm text-ink-soft">Noch kein Plantext.</p>
              )}
            </div>
          )}
        </div>
        <DialogFooter className="flex-row flex-wrap">
          {error && (
            <p className="w-full" role="alert">
              {error}
            </p>
          )}
          {session.plan && (
            <Button
              variant="ghost"
              className="mr-auto px-2 text-destructive"
              disabled={busy}
              onClick={() => setConfirm("delete")}
            >
              Plan löschen
            </Button>
          )}
          <Button
            className="px-2"
            variant="outline"
            disabled={busy}
            onClick={cancel}
          >
            Abbrechen
          </Button>
          <Button
            disabled={busy || !text.trim() || text === session.plan}
            onClick={() => void submit(text)}
          >
            Speichern
          </Button>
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
