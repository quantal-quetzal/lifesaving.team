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
            status: z.array(z.nativeEnum(ShopOrderStatus)).optional(),
          })
          .optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const orders = await prisma.shopOrder.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
          status: { in: input.filter?.status },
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
  getItemById: organizationOwnerProcedure
    .input(
      z.object({
        itemId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await prisma.item.findUnique({
        where: {
          id: input.itemId,
          Shop: { organizationId: ctx.organizationId },
        },
        include: {
          combinations: {
            include: { variant: true, size: true },
          },
          images: true,
        },
      });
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
  allItemVariants: organizationOwnerProcedure
    .input(z.object({ shopId: z.number() }))
    .query(async ({ input, ctx }) => {
      return await prisma.itemVariant.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
        },
      });
    }),
  allItemSizes: organizationOwnerProcedure
    .input(z.object({ shopId: z.number() }))
    .query(async ({ input, ctx }) => {
      return await prisma.itemSize.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
        },
      });
    }),
  createItemCombination: organizationOwnerProcedure
    .input(
      z.object({
        itemId: z.number(),
        sizeId: z.number(),
        variantId: z.number(),
        price: z.number().nonnegative(),
        stock: z.union([z.number().int(), z.literal(null)]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // All checks passed, now we can create the item combination
      const newItemCombination = await prisma.itemCombination.create({
        data: {
          item: {
            connect: {
              id: input.itemId,
              Shop: { organizationId: ctx.organizationId },
            },
          },
          size: {
            connect: {
              id: input.sizeId,
              shop: { organizationId: ctx.organizationId },
            },
          },
          variant: {
            connect: {
              id: input.variantId,
              shop: { organizationId: ctx.organizationId },
            },
          },
          price: input.price,
          stock: input.stock,
        },
      });

      return newItemCombination;
    }),
  createItem: organizationOwnerProcedure
    .input(
      z.object({
        shopId: z.number(),
        name: z.string().nonempty(),
        description: z.string().nonempty(),
        imageUrl: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const newItem = await prisma.item.create({
        data: {
          name: input.name,
          description: input.description,
          images: {
            createMany: { data: [{ src: input.imageUrl }] },
          },
          Shop: {
            connect: {
              id: input.shopId,
              organizationId: ctx.organizationId,
            },
          },
        },
      });

      return newItem;
    }),
  updateItem: organizationOwnerProcedure
    .input(
      z.object({
        itemId: z.number(),
        name: z.string().nonempty(),
        description: z.string().nonempty(),
        imageUrl: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const updatedItem = await prisma.item.update({
        where: {
          id: input.itemId,
          Shop: { organizationId: ctx.organizationId },
        },
        data: {
          name: input.name,
          description: input.description,
          images: {
            createMany: { data: [{ src: input.imageUrl }] },
          },
        },
      });

      return updatedItem;
    }),
});
