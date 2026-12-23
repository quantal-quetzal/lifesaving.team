import { lazy, Suspense } from "react";

const DemoApplication = lazy(() => import("./App"));

const ConvexApplication = lazy(() =>
  import("./convex/ConvexApplication").then(({ ConvexApplication }) => ({
    default: ConvexApplication,
  })),
);

export function AppRoot() {
  if (
    import.meta.env.VITE_DATA_MODE === "convex" &&
    import.meta.env.VITE_CONVEX_URL
  ) {
    return (
      <Suspense fallback={<main className="min-h-screen bg-paper" />}>
        <ConvexApplication />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<main className="min-h-screen bg-paper" />}>
      <DemoApplication />
    </Suspense>
  );
}
