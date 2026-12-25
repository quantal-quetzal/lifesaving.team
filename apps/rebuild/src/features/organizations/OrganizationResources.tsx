import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { Plus } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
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
import { VenueDialog } from "../training/ResourceFields";
import { stockLabel, type Venue } from "../training/trainingContext";
import { venueTypes } from "../training/catalog";
import { scheduleError } from "../training/weekModel";

type Draft = { id?: string; name: string; revision: number; archived: boolean };
export function OrganizationResources({
  organizationId,
  admin,
}: {
  organizationId: Id<"organizations">;
  admin: boolean;
}) {
  const data = useQuery(api.schedule.organizationResources, { organizationId });
  const save = useMutation(api.schedule.saveMaterial);
  const [venue, setVenue] = useState<Venue | "new" | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!data) return <p role="status">Ressourcen werden geladen …</p>;
  const { catalog, changes, venues } = data;
  function open(d: Draft) {
    setError("");
    setDraft(d);
  }
  async function submit(archived: boolean) {
    if (!draft || busy) return;
    setBusy(true);
    try {
      await save({ ...draft, organizationId, archived });
      setDraft(null);
    } catch (e) {
      setError(scheduleError(e));
    } finally {
      setBusy(false);
    }
  }
  function list(archived: boolean) {
    return Object.entries(catalog.all)
      .filter(([id]) => Object.hasOwn(catalog.active, id) !== archived)
      .sort((a, b) => a[1].localeCompare(b[1], "de"))
      .map(([id, name]) => {
        const item = changes.find(
          (row) => (row.standard ?? "custom-" + row._id) === id,
        );
        return admin ? (
          <Button
            key={id}
            size="sm"
            variant="outline"
            className="max-w-full h-auto whitespace-normal [overflow-wrap:anywhere]"
            onClick={() =>
              open({ id, name, archived, revision: item?.revision ?? 0 })
            }
          >
            {name}
          </Button>
        ) : (
          <span key={id} className="text-sm">
            {name}
          </span>
        );
      });
  }
  function places(archived: boolean) {
    return venues
      .filter((v) => !!v.archived === archived)
      .map((v) => (
        <div
          key={v._id}
          className="flex items-center justify-between gap-2 py-2 text-sm"
        >
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <strong>{v.name}</strong>
            <p>
              {[
                venueTypes[v.kind],
                v.poolMeters && v.poolMeters + " m",
                v.lanes !== undefined &&
                  (v.lanes === 1 ? "1 Bahn" : v.lanes + " Bahnen"),
                stockLabel(v.inventory, catalog.all),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          {admin && (
            <Button variant="outline" size="sm" onClick={() => setVenue(v)}>
              Bearbeiten
            </Button>
          )}
        </div>
      ));
  }
  const archived = list(true);
  const old = places(true);
  return (
    <>
      <PageSection
        id="organization-materials"
        title="Material"
        actions={
          admin && (
            <Button
              size="sm"
              onClick={() => open({ name: "", revision: 0, archived: false })}
            >
              <Plus />
              Material
            </Button>
          )
        }
      >
        <ContentPanel>
          <div className="flex flex-wrap gap-2">
            {list(false)}
            {!Object.keys(catalog.active).length && (
              <p>Kein aktives Material.</p>
            )}
          </div>
          {admin && archived.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-bold">
                Inaktiv ({archived.length})
              </summary>
              <div className="flex flex-wrap gap-2 mt-2">{archived}</div>
            </details>
          )}
        </ContentPanel>
      </PageSection>
      <PageSection
        id="organization-venues"
        title="Trainingsstätten"
        actions={
          admin && (
            <Button size="sm" onClick={() => setVenue("new")}>
              <Plus />
              Trainingsstätte
            </Button>
          )
        }
      >
        <ContentPanel>
          <div className="divide-y divide-ink/15">{places(false)}</div>
          {!venues.some((v) => !v.archived) && (
            <p className="text-sm">Noch keine aktive Trainingsstätte.</p>
          )}
          {admin && old.length > 0 && (
            <details>
              <summary className="cursor-pointer text-sm font-bold">
                Archiv ({old.length})
              </summary>
              {old}
            </details>
          )}
        </ContentPanel>
      </PageSection>
      {venue && (
        <VenueDialog
          organizationId={organizationId}
          venue={venue === "new" ? undefined : venue}
          catalog={catalog}
          close={() => setVenue(null)}
        />
      )}
      {draft && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v && !busy) setDraft(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {draft.id ? "Material bearbeiten" : "Material anlegen"}
              </DialogTitle>
              <DialogDescription>
                Für alle Trainingsgruppen. Deaktivierte Einträge bleiben in
                bestehenden Terminen erhalten.
              </DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(false);
              }}
            >
              <label className="font-bold text-sm">
                Bezeichnung
                <Input
                  required
                  maxLength={80}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </label>
              {draft.id?.startsWith("custom-") && (
                <p className="text-xs break-all">Import-ID · {draft.id}</p>
              )}
              {error && <p role="alert">{error}</p>}
              <DialogFooter>
                {draft.id && !draft.archived && (
                  <Button
                    type="button"
                    disabled={busy}
                    variant="ghost"
                    onClick={() => void submit(true)}
                  >
                    Deaktivieren
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setDraft(null)}
                >
                  Abbrechen
                </Button>
                <Button disabled={busy || !draft.name.trim()}>
                  {draft.archived ? "Aktivieren" : "Speichern"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
