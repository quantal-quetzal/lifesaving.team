import { createFileRoute } from "@tanstack/react-router";
import { parseYear } from "@/features/workspace/routeState";
import { WorkspaceRouteView } from "@/features/workspace/WorkspaceRouteView";

export const Route = createFileRoute("/training/$groupId")({
  validateSearch: (search: Record<string, unknown>) => {
    const year = parseYear(search, new Date().getFullYear());
    return {
      ...(typeof search.year === "number" || typeof search.year === "string"
        ? { year }
        : {}),
      ...(typeof search.plan === "string" ? { plan: search.plan } : {}),
    };
  },
  component: TrainingGroupRoute,
});

function TrainingGroupRoute() {
  const { groupId } = Route.useParams();
  const { year = new Date().getFullYear(), plan } = Route.useSearch();
  return (
    <WorkspaceRouteView
      route={{ section: "training", groupId, year, planId: plan }}
    />
  );
}
