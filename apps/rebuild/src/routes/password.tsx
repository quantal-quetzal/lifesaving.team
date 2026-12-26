import { createFileRoute } from "@tanstack/react-router";
import { PasswordLanding } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/password")({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === "string" ? search.code : "",
  }),
  component: PasswordRoute,
});

function PasswordRoute() {
  const { code } = Route.useSearch();
  return <PasswordLanding code={code} />;
}
