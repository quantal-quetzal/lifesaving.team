import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceRouteView } from "@/features/workspace/WorkspaceRouteView";

export const Route = createFileRoute("/organization")({
  component: () => <WorkspaceRouteView route={{ section: "organization" }} />,
});
