import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useConvexAuth } from "convex/react";
import { AcceptInvitation, SignInPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/invite/$token")({
  component: InvitationRoute,
});

function InvitationRoute() {
  const { token } = Route.useParams();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const href = useRouterState({ select: (state) => state.location.href });
  useEffect(() => {
    if (!isLoading && !isAuthenticated)
      sessionStorage.setItem("workspaceReturnPath", href);
  }, [href, isAuthenticated, isLoading]);
  if (isLoading)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!isAuthenticated) return <SignInPage />;
  return <AcceptInvitation token={token} />;
}
