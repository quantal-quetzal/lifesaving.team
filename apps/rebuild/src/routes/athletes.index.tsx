import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteView } from "@/features/workspace/WorkspaceRouteView";

export const Route = createFileRoute("/athletes/")({
  component: () => <WorkspaceRouteView route={{ section: "athletes" }} />,
});
