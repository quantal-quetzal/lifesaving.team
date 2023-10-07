import { prisma } from "@/server/db";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";

export const shopRouter = createTRPCRouter({
  getItemById: publicProcedure
    .input(
      z.object({
        itemId: z.number(),
      })
    )
    .query(async ({ input }) => {
      const item = await prisma.item.findUniqueOrThrow({
        where: { id: input.itemId },
        select: {
          id: true,
          name: true,
          description: true,
          images: true,
          combinations: {
            select: {
              itemId: true,
              id: true,
              price: true,
              stock: true,
              images: true,
              variant: {
                select: {
                  id: true,
                  label: true,
                },
              },
              size: {
                select: {
                  id: true,
                  label: true,
                },
              },
            },
          },
        },
      });

      return item;
    }),
  getAvailableItems: publicProcedure
    .input(
      z.object({
        shopSlug: z.string(),
      })
    )
    .query(async ({ input }) => {
      const shop = await prisma.shop.findUniqueOrThrow({
        where: { slug: input.shopSlug },
        select: {
          id: true,
          slug: true,
          items: {
            select: {
              id: true,
              name: true,
              description: true,
              combinations: {
                select: {
                  id: true,
                  price: true,
                  stock: true,
                  variant: {
                    select: {
                      id: true,
                      label: true,
                    },
                  },
                  size: {
                    select: {
                      id: true,
                      label: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      return shop.items;
    }),
});
