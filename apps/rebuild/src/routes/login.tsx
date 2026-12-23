import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { SignInPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
  }),
  component: LoginRoute,
});

function LoginRoute() {
  const { returnTo } = Route.useSearch();
  useEffect(() => {
    if (returnTo) sessionStorage.setItem("workspaceReturnPath", returnTo);
  }, [returnTo]);
  return <SignInPage />;
}
