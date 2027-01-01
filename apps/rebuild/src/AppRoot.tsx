import { useMemo } from "react";
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { RouterProvider } from "@tanstack/react-router";
import { api } from "../convex/_generated/api";
import { Toaster } from "@/components/ui/sonner";
import { router } from "./router";

export function AppRoot() {
  const publicStandalone = /^\/(?:trainingsplanung|qr|s\/[^/]+)\/?$/.test(
    window.location.pathname,
  );
  const url = publicStandalone ? undefined : import.meta.env.VITE_CONVEX_URL;
  const client = useMemo(
    () => (url ? new ConvexReactClient(url) : null),
    [url],
  );
  if (publicStandalone) return <RouterProvider router={router} />;
  if (!client)
    return (
      <main className="grid min-h-screen place-items-center bg-paper p-6">
        <p>Convex ist nicht konfiguriert.</p>
      </main>
    );
  return (
    <ConvexAuthProvider
      client={client}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      <RouterProvider router={router} />
      <Toaster position="bottom-right" />
    </ConvexAuthProvider>
  );
}
