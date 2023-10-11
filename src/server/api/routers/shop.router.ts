import { prisma } from "@/server/db";
import { captureOrder, createOrder } from "@/server/paypal/paypal";
import { cartItemSchema } from "@/utils/cart/types";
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
  paypal_createOrder: publicProcedure
    .input(
      z.object({
        cart: z.object({
          items: z.array(cartItemSchema),
        }),
      })
    )
    .mutation(async ({ input }) => {
      const res = await createOrder({
        amount: {
          currency_code: "EUR",
          value:
            input.cart.items.reduce((prev, curr) => prev + curr.price, 0) + "",
          breakdown: {
            item_total: {
              currency_code: "EUR",
              value:
                input.cart.items.reduce((prev, curr) => prev + curr.price, 0) +
                "",
            },
          },
        },
        items: input.cart.items.map((item) => ({
          name: item.name,
          unit_amount: {
            currency_code: "EUR",
            value: item.price + "",
          },
          quantity: "1",
        })),
      });
      return res.jsonResponse.id;
    }),
  paypal_onApprove: publicProcedure
    .input(z.object({ orderID: z.string() }))
    .mutation(async ({ input }) => {
      await captureOrder(input.orderID);
    }),
});
