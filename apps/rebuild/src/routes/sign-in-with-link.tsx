import { createFileRoute } from "@tanstack/react-router";
import { MagicLinkLanding } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/sign-in-with-link")({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === "string" ? search.code : "",
  }),
  component: MagicLinkRoute,
});

function MagicLinkRoute() {
  const { code } = Route.useSearch();
  return <MagicLinkLanding code={code} />;
}
