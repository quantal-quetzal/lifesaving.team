import { createFileRoute } from "@tanstack/react-router";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";

export const Route = createFileRoute("/s/$code")({
  loader: ({ params }) =>
    new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL).query(
      api.shortLinks.resolve,
      { code: params.code },
    ),
  component: RedirectPage,
  errorComponent: () => (
    <main className="p-10">Kurzlink momentan nicht erreichbar.</main>
  ),
});
function RedirectPage() {
  const url = Route.useLoaderData();
  useEffect(() => {
    if (url) location.replace(url);
  }, [url]);
  return (
    <main className="p-10">
      {url ? <a href={url}>Weiter zum Ziel</a> : "Kurzlink nicht gefunden."}
    </main>
  );
}
