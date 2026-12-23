import { createFileRoute } from "@tanstack/react-router";
import { parseYear } from "@/features/workspace/routeState";
import { WorkspaceRouteView } from "@/features/workspace/WorkspaceRouteView";

export const Route = createFileRoute("/athletes/$athleteId")({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(search.from === "squads" ? { from: "squads" as const } : {}),
    ...(typeof search.squadId === "string" ? { squadId: search.squadId } : {}),
    ...(typeof search.year === "number" || typeof search.year === "string"
      ? { year: parseYear(search, new Date().getFullYear()) }
      : {}),
  }),
  component: AthleteDetailRoute,
});

function AthleteDetailRoute() {
  const { athleteId } = Route.useParams();
  const search = Route.useSearch();
  return (
    <WorkspaceRouteView route={{ section: "athletes", athleteId, ...search }} />
  );
}
