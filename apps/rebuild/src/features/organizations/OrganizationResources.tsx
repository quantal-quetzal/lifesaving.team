import { useState } from "react";
import { useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { VenueDialog } from "../training/ResourceFields";
import { type Venue } from "../training/trainingContext";
import { venueTypes } from "../training/catalog";
export function OrganizationResources({
  organizationId,
  admin,
}: {
  organizationId: Id<"organizations">;
  admin: boolean;
}) {
  const data = useQuery(api.schedule.organizationResources, { organizationId });
  const [venue, setVenue] = useState<Venue | "new" | null>(null);
  if (!data) return <p role="status">Trainingsstätten werden geladen …</p>;
  const { venues } = data;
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
  const old = places(true);
  return (
    <>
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
          close={() => setVenue(null)}
        />
      )}
    </>
  );
}
