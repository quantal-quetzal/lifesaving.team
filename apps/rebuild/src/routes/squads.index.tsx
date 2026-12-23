import { createFileRoute } from "@tanstack/react-router";
import { parseYear } from "@/features/workspace/routeState";
import { WorkspaceRouteView } from "@/features/workspace/WorkspaceRouteView";

export const Route = createFileRoute("/squads/")({
  validateSearch: (search: Record<string, unknown>) => {
    const year = parseYear(search, new Date().getFullYear());
    return typeof search.year === "number" || typeof search.year === "string"
      ? { year }
      : {};
  },
  component: SquadListRoute,
});

function SquadListRoute() {
  const { year = new Date().getFullYear() } = Route.useSearch();
  return <WorkspaceRouteView route={{ section: "squads", year }} />;
}
