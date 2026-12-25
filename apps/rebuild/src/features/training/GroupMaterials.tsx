import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { scheduleError } from "./weekModel";
import type { MaterialCatalog } from "./catalog";
export function GroupMaterials({
  groupId,
  catalog,
  hidden,
  revision,
  close,
}: {
  groupId: Id<"trainingGroups">;
  catalog: MaterialCatalog;
  hidden: string[];
  revision: number;
  close: () => void;
}) {
  const [excluded, setExcluded] = useState(hidden);
  const [initial] = useState(revision);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = useMutation(api.schedule.setGroupMaterials);
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !busy) close();
      }}
    >
      <DialogContent className="max-h-[92dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Material der Gruppe</DialogTitle>
          <DialogDescription>
            Ausgewähltes Material steht in der Planung zur Auswahl. Die
            Verfügbarkeit legst du am Termin fest.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(catalog.active).map(([id, label]) => (
            <label
              key={id}
              className="flex items-center gap-2 text-sm [overflow-wrap:anywhere]"
            >
              <Checkbox
                checked={!excluded.includes(id)}
                onCheckedChange={(v) =>
                  setExcluded(
                    v ? excluded.filter((i) => i !== id) : [...excluded, id],
                  )
                }
              />
              {label}
            </label>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={close}>
            Abbrechen
          </Button>
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await save({ groupId, revision: initial, hidden: excluded });
                close();
              } catch (e) {
                setError(scheduleError(e));
                setBusy(false);
              }
            }}
          >
            Speichern
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
