import { createFileRoute } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";
import { SignInPage } from "@/features/auth/AuthPages";
import { WorkspaceRouteView } from "@/features/workspace/WorkspaceRouteView";

export const Route = createFileRoute("/")({
  component: IndexRoute,
});

function IndexRoute() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  if (isLoading)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  return isAuthenticated ? (
    <WorkspaceRouteView route={{ section: "overview" }} />
  ) : (
    <SignInPage />
  );
}
