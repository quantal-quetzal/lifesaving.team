import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
} from "@/components/ui/select";
import { venueTypes } from "./catalog";
import { type Venue } from "./trainingContext";
import { scheduleError } from "./weekModel";

export function PickOne({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  change: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      {label}
      <Select
        value={value}
        onValueChange={(id) => {
          if (id !== value && Object.hasOwn(options, id)) change(id);
        }}
      >
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([id, name]) => (
            <SelectItem key={id} value={id}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function Lanes({
  value,
  change,
  max,
}: {
  value?: number;
  change: (n?: number) => void;
  max?: number;
}) {
  return (
    <label>
      Bahnen{max !== undefined && " von " + max}
      <Input
        type="number"
        min={0}
        max={max}
        placeholder="Offen"
        value={value ?? ""}
        onChange={(e) =>
          change(e.target.value === "" ? undefined : Number(e.target.value))
        }
      />
    </label>
  );
}
type VenueDraft = Pick<Venue, "name" | "kind" | "poolMeters" | "lanes">;
export function VenueDialog({
  organizationId,
  venue,
  close,
}: {
  organizationId: Id<"organizations">;
  venue?: Venue;
  close: () => void;
}) {
  const [draft, set] = useState<VenueDraft>(
    venue
      ? {
          name: venue.name,
          kind: venue.kind,
          poolMeters: venue.poolMeters,
          lanes: venue.lanes,
        }
      : { name: "", kind: "pool" },
  );
  const [deleting, setDeleting] = useState(false);
  const remove = useMutation(api.schedule.deleteVenue);
  const save = useMutation(api.schedule.saveVenue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(archive = false) {
    setBusy(true);
    try {
      if (deleting && venue) {
        await remove({
          organizationId,
          id: venue._id,
          revision: venue.revision,
        });

        close();
        return;
      }
      await save({
        ...draft,
        organizationId,
        id: venue?._id,
        revision: venue?.revision ?? 0,
        archived: archive,
      });

      close();
    } catch (e) {
      setError(scheduleError(e));
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !busy) close();
      }}
    >
      <DialogContent className="max-h-[92dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Trainingsstätte</DialogTitle>
          <DialogDescription>
            Für alle Gruppen der Organisation. Archivierte Orte bleiben bei
            bestehenden Terminen erhalten.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3 text-sm font-bold"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void submit();
          }}
        >
          {deleting ? (
            <p>„{venue?.name}“ endgültig aus dem Archiv löschen?</p>
          ) : (
            <>
              <label>
                Name
                <Input
                  value={draft.name}
                  required
                  maxLength={120}
                  onChange={(e) => set({ ...draft, name: e.target.value })}
                />
              </label>
              <PickOne
                label="Art"
                value={draft.kind}
                options={venueTypes}
                change={(kind) =>
                  set({
                    ...draft,
                    kind: kind as Venue["kind"],
                    poolMeters: undefined,
                    lanes: undefined,
                  })
                }
              />
              {draft.kind === "pool" && (
                <div className="grid grid-cols-2 gap-2">
                  <PickOne
                    label="Bahnlänge"
                    value={String(draft.poolMeters ?? "none")}
                    options={{ none: "Offen", "25": "25 m", "50": "50 m" }}
                    change={(v) =>
                      set({
                        ...draft,
                        poolMeters:
                          v === "none" ? undefined : v === "25" ? 25 : 50,
                      })
                    }
                  />
                  <Lanes
                    value={draft.lanes}
                    change={(lanes) => set({ ...draft, lanes })}
                  />
                </div>
              )}
            </>
          )}{" "}
          {error && <p role="alert">{error}</p>}
          <DialogFooter>
            {venue?.archived && !deleting && (
              <Button
                variant="ghost"
                type="button"
                onClick={() => setDeleting(true)}
              >
                Löschen
              </Button>
            )}
            {venue && !venue.archived && (
              <Button
                disabled={busy}
                type="button"
                variant="ghost"
                onClick={() => void submit(true)}
              >
                Archivieren
              </Button>
            )}
            <Button type="button" variant="outline" onClick={close}>
              Abbrechen
            </Button>
            <Button
              variant={deleting ? "destructive" : "default"}
              disabled={busy || !draft.name.trim()}
            >
              {deleting
                ? "Endgültig löschen"
                : venue?.archived
                  ? "Reaktivieren"
                  : "Speichern"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
