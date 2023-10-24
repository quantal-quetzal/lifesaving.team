import { prisma } from "@/server/db";
import { ShopOrderStatus } from "@prisma/client";
import { z } from "zod";
import { createTRPCRouter, organizationOwnerProcedure } from "../trpc";

export const shopSettingsRouter = createTRPCRouter({
  getFirstShop: organizationOwnerProcedure.query(async ({ ctx }) => {
    return await prisma.shop.findFirst({
      where: { organizationId: ctx.organizationId },
      select: {
        id: true,
        organizationId: true,
        name: true,
        slug: true,
      },
    });
  }),
  getShopById: organizationOwnerProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      return await prisma.shop.findUniqueOrThrow({
        where: { id: input.id, organizationId: ctx.organizationId },
        select: {
          id: true,
          organizationId: true,
          name: true,
          slug: true,
        },
      });
    }),
  getOrders: organizationOwnerProcedure
    .input(
      z.object({
        shopId: z.number(),
        filter: z
          .object({
            status: z.nativeEnum(ShopOrderStatus).optional(),
          })
          .optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const orders = await prisma.shopOrder.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
          status: input.filter?.status,
        },
        orderBy: { date: "desc" },
        select: {
          id: true,
          status: true,
          date: true,
          externalId: true,
          orderedItems: {
            select: {
              id: true,
              itemCombinationId: true,
              item: { select: { id: true, name: true } },
              price: true,
              size: { select: { id: true, label: true } },
              variant: { select: { id: true, label: true } },
              shippingMethod: true,
            },
          },
          customer: {
            select: {
              id: true,
              externalId: true,
              firstName: true,
              lastName: true,
              email: true,
              invoiceAddress: true,
              shippingAddress: true,
              phone: true,
            },
          },
        },
      });

      return orders;
    }),
  getItems: organizationOwnerProcedure
    .input(
      z.object({
        shopId: z.number(),
        filter: z.object({}).optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await prisma.item.findMany({
        where: {
          Shop: { id: input.shopId, organizationId: ctx.organizationId },
        },
        include: {
          combinations: {
            include: { variant: true, size: true },
          },
        },
      });
    }),
});
