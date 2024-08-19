import { createTRPCRouter } from "@/server/api/trpc";
import { analyticsRouter } from "./routers/analytics.router";
import { athleteRouter } from "./routers/athlete.router";
import { athleteUploadRouter } from "./routers/athleteUpload.router";
import { certificateRouter } from "./routers/certificate.router";
import { competitionRouter } from "./routers/competition.router";
import { disciplineRouter } from "./routers/discipline.router";
import { meetRouter } from "./routers/meet.router";
import { organizationRouter } from "./routers/organization.router";
import { performanceRouter } from "./routers/performance.router";
import { planRouter } from "./routers/plan.router";
import { shopRouter } from "./routers/shop.router";
import { shopSettingsRouter } from "./routers/shopSettings.router";
import { trainingGroupRouter } from "./routers/trainingGroup.router";
import { trainingSeriesRouter } from "./routers/trainingSeries.router";
import { trainingSessionRouter } from "./routers/trainingSession.router";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  athlete: athleteRouter,
  athleteUpload: athleteUploadRouter,
  trainingSeries: trainingSeriesRouter,
  trainingSession: trainingSessionRouter,
  trainingGroup: trainingGroupRouter,
  competition: competitionRouter,
  plan: planRouter,
  organization: organizationRouter,
  certificate: certificateRouter,
  analytics: analyticsRouter,
  discipline: disciplineRouter,
  performance: performanceRouter,
  shop: shopRouter,
  shopSettings: shopSettingsRouter,
  meet: meetRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
