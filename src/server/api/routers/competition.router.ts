import { prisma } from "@/server/db";
import { fetchAndStoreRss } from "@/server/rss/rss";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const competitionRouter = createTRPCRouter({
  competitionFeed: organizationProcedure
    .input(z.object({ after: z.date() }))
    .query(async ({ input }) => {
      await fetchAndStoreRss({
        url: "https://rettungssport.com/wettkampf/feed",
      });

      return prisma.rssItem.findMany({
        where: {
          eventDate: { gte: input.after },
        },
        orderBy: {
          eventDate: "asc",
        },
        select: {
          id: true,
          title: true,
          pubDate: true,
          creator: true,
          eventDate: true,
        },
      });
    }),
  competitionFeedItemById: organizationProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return prisma.rssItem.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          title: true,
          pubDate: true,
          creator: true,
          content: true,
          link: true,
          eventDate: true,
        },
      });
    }),
});
