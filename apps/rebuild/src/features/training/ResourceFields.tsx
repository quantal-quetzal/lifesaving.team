import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  conditioning,
  technical,
  methods,
  materialLabels,
  type MaterialCatalog,
  contents,
  venueTypes,
  keys,
} from "./catalog";
import { stockLabel, type Preferences, type Venue } from "./trainingContext";
import { scheduleError, type Timing } from "./weekModel";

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
function Multi<K extends string>({
  label,
  catalog,
  value = [],
  change,
}: {
  label: string;
  catalog: Partial<Record<K, string>>;
  value?: K[];
  change: (v: K[]) => void;
}) {
  return (
    <details>
      <summary className="cursor-pointer">
        {label}{" "}
        <span className="font-normal">
          {value
            .filter((id) => Object.hasOwn(catalog, id))
            .map((id) => catalog[id])
            .join(", ")}
        </span>
      </summary>
      <div className="grid gap-2 my-2 sm:grid-cols-2">
        {(Object.keys(catalog) as K[]).map((id) => (
          <label key={id} className="flex items-center gap-2 font-normal">
            <Checkbox
              checked={value.includes(id)}
              onCheckedChange={(v) =>
                change(v ? [...value, id] : value.filter((k) => k !== id))
              }
            />
            {catalog[id]}
          </label>
        ))}
      </div>
    </details>
  );
}
export function FocusFields({
  value: p,
  catalog,
  change,
  template,
}: {
  value: Preferences;
  catalog: MaterialCatalog;
  change: (v: Preferences) => void;
  template: boolean;
}) {
  return (
    <details>
      <summary className="cursor-pointer">
        {template ? "Meine Präferenzen" : "Trainingsvorgaben"}
      </summary>
      <div className="grid gap-3 mt-2 pl-2">
        {template && (
          <p className="font-normal text-ink-soft">
            Persönliche Wünsche für dieses Zeitfenster. Sie ändern weder
            Saisonziele noch Ressourcen.
          </p>
        )}
        <Multi
          label="Konditionelle Ziele"
          catalog={conditioning}
          value={p.objectives}
          change={(objectives) => change({ ...p, objectives })}
        />
        <Multi
          label="Technische Ziele"
          catalog={technical}
          value={p.objectives}
          change={(objectives) => change({ ...p, objectives })}
        />
        <Multi
          label="Inhalte"
          catalog={contents}
          value={p.contents}
          change={(contents) =>
            change({
              ...p,
              contents,
              avoidContents: p.avoidContents?.filter(
                (id) => !contents.includes(id),
              ),
            })
          }
        />
        <Multi
          label="Methoden"
          catalog={methods}
          value={p.methods}
          change={(methods) =>
            change({
              ...p,
              methods,
              avoidMethods: p.avoidMethods?.filter(
                (id) => !methods.includes(id),
              ),
            })
          }
        />
        {template && (
          <>
            <Multi
              label="Bevorzugtes Material"
              catalog={{
                ...catalog.available,
                ...Object.fromEntries(
                  (p.materials ?? []).map((id) => [
                    id,
                    materialLabels(catalog)[id] ?? id,
                  ]),
                ),
              }}
              value={p.materials}
              change={(materials) => change({ ...p, materials })}
            />
            <Multi
              label="Inhalte eher vermeiden"
              catalog={contents}
              value={p.avoidContents}
              change={(avoidContents) =>
                change({
                  ...p,
                  avoidContents,
                  contents: p.contents?.filter(
                    (id) => !avoidContents.includes(id),
                  ),
                })
              }
            />
            <Multi
              label="Methoden eher vermeiden"
              catalog={methods}
              value={p.avoidMethods}
              change={(avoidMethods) =>
                change({
                  ...p,
                  avoidMethods,
                  methods: p.methods?.filter(
                    (id) => !avoidMethods.includes(id),
                  ),
                })
              }
            />
            {(["minimalChanges", "simpleSetup"] as const).map((key) => (
              <label key={key} className="flex gap-2 items-center">
                <Checkbox
                  checked={!!p[key]}
                  onCheckedChange={(v) => change({ ...p, [key]: !!v })}
                />
                {key === "simpleSetup"
                  ? "Einfacher Aufbau"
                  : "Wenig Materialwechsel"}
              </label>
            ))}
          </>
        )}
      </div>
    </details>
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
export function StockFields({
  value,
  change,
  inventory = false,
  catalog,
  venue,
}: {
  value: Timing["materials"];
  change: (v: Timing["materials"]) => void;
  inventory?: boolean;
  catalog: MaterialCatalog;
  venue?: Venue;
}) {
  const materials = materialLabels(catalog);
  const choices = inventory ? catalog.active : catalog.available;
  const items = Array.isArray(value) ? value : [];
  return (
    <div className="grid gap-2">
      <PickOne
        label={inventory ? "Ausstattung" : "Material"}
        value={
          value === undefined
            ? "open"
            : value === "unknown"
              ? "unknown"
              : items.length
                ? "list"
                : "none"
        }
        options={{
          open: "Nicht angegeben",
          unknown: "Unbekannt",
          none: "Kein Material",
          ...(items.length ? { list: "Weiteres Material …" } : {}),
          ...Object.fromEntries(
            keys(choices)
              .filter((id) => !items.some((i) => i.id === id))
              .map((id) => [id, materials[id]]),
          ),
        }}
        change={(v) => {
          if (v === "list") return;
          if (v === "open" || v === "unknown" || v === "none")
            change(v === "open" ? undefined : v === "unknown" ? "unknown" : []);
          else
            change([
              ...items,
              {
                id: v as keyof typeof materials,
                ...(!inventory &&
                Array.isArray(venue?.inventory) &&
                !venue.inventory.some((i) => i.id === v)
                  ? { brought: true }
                  : {}),
              },
            ]);
        }}
      />
      {venue && venue.inventory !== undefined && (
        <p className="font-normal">
          Vor Ort · {stockLabel(venue.inventory, materials)}
        </p>
      )}
      {Array.isArray(value) && (
        <>
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap gap-2 items-center">
              <span>{materials[item.id] ?? item.id}</span>
              <Input
                className="w-20"
                type="number"
                aria-label={"Menge " + (materials[item.id] ?? item.id)}
                min={1}
                placeholder="Stk."
                value={item.quantity ?? ""}
                onChange={(e) =>
                  change(
                    items.map((i) =>
                      i === item
                        ? {
                            ...i,
                            quantity: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          }
                        : i,
                    ),
                  )
                }
              />
              {!inventory && (
                <label className="flex items-center gap-1 font-normal">
                  <Checkbox
                    checked={!!item.brought}
                    onCheckedChange={(v) =>
                      change(
                        items.map((i) =>
                          i === item ? { ...i, brought: !!v } : i,
                        ),
                      )
                    }
                  />
                  Mitgebracht
                </label>
              )}
              <Button
                type="button"
                size="xs"
                variant="ghost"
                aria-label={(materials[item.id] ?? item.id) + " entfernen"}
                onClick={() => change(items.filter((i) => i !== item))}
              >
                Entfernen
              </Button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
type VenueDraft = Pick<
  Venue,
  "name" | "kind" | "poolMeters" | "lanes" | "inventory"
>;
export function VenueDialog({
  organizationId,
  venue,
  close,
  catalog,
}: {
  organizationId: Id<"organizations">;
  venue?: Venue;
  close: () => void;
  catalog: MaterialCatalog;
}) {
  const [draft, set] = useState<VenueDraft>(
    venue
      ? {
          name: venue.name,
          kind: venue.kind,
          poolMeters: venue.poolMeters,
          lanes: venue.lanes,
          inventory: venue.inventory,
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
              <StockFields
                catalog={catalog}
                inventory
                value={draft.inventory}
                change={(inventory) => set({ ...draft, inventory })}
              />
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
