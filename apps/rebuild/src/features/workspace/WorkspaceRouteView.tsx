import { lazy, Suspense, useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";
import { SignInPage } from "@/features/auth/AuthPages";
import type { WorkspaceRouteState } from "./routeState";

const ConvexWorkspaceData = lazy(() =>
  import("@/convex/ConvexWorkspaceData").then((module) => ({
    default: module.ConvexWorkspaceData,
  })),
);

export function WorkspaceRouteView({ route }: { route: WorkspaceRouteState }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const href = useRouterState({ select: (state) => state.location.href });
  useEffect(() => {
    if (!isLoading && !isAuthenticated)
      sessionStorage.setItem("workspaceReturnPath", href);
  }, [href, isAuthenticated, isLoading]);
  if (isLoading)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!isAuthenticated) return <SignInPage />;
  return (
    <Suspense
      fallback={<main className="min-h-screen bg-paper" aria-busy="true" />}
    >
      <ConvexWorkspaceData route={route} />
    </Suspense>
  );
}
