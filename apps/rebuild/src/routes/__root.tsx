import { createRootRoute, Outlet } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: Outlet,
  notFoundComponent: () => (
    <main className="grid min-h-screen place-items-center bg-paper p-6">
      <h1 className="text-xl font-black">Seite nicht gefunden</h1>
    </main>
  ),
});
