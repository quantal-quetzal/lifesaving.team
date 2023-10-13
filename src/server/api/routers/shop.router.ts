import { prisma } from "@/server/db";
import {
  captureOrder,
  createOrder,
  enrichAndCheckCartWithDbInformation,
} from "@/server/paypal/paypal";
import { cartItemSchema } from "@/utils/cart/types";
import { Prisma } from "@prisma/client";
import { TRPCError } from "@trpc/server";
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
      try {
        const enrichedAndCheckedItems =
          await enrichAndCheckCartWithDbInformation({
            items: input.cart.items,
          });

        const res = await createOrder({
          purchaseItems: enrichedAndCheckedItems.map((item) => ({
            name: item.combinationFromDb.item.name,
            description: item.combinationFromDb.item.description,
            quantity: 1,
            price: item.combinationFromDb.price,
          })),
        });

        await prisma.shopOrder.create({
          data: {
            status: "CREATED",
            externalId: "paypal_" + res.jsonResponse.id,
            orderedItems: {
              createMany: {
                data: enrichedAndCheckedItems.map((item) => ({
                  itemId: item.itemId,
                  itemCombinationId: item.itemCombinationId,
                  price: item.combinationFromDb.price,
                  shippingMethod: item.combinationFromDb.item.shippingMethod,
                  itemSizeId: item.combinationFromDb.sizeId,
                  itemVariantId: item.combinationFromDb.variantId,
                })),
              },
            },
          },
        });
        console.log(`Created order ${"paypal_" + res.jsonResponse.id}.`);

        return res.jsonResponse.id;
      } catch (e: unknown) {
        if (e instanceof Error) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: e.message,
          });
        }
        console.error(e);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
        });
      }
    }),
  paypal_onApprove: publicProcedure
    .input(z.object({ orderID: z.string() }))
    .mutation(async ({ input }) => {
      try {
        console.log("paypal_onApprove called");
        const { id: internalOrderId, orderedItems } =
          await prisma.shopOrder.findUniqueOrThrow({
            where: { externalId: `paypal_${input.orderID}` },
            include: { orderedItems: { include: { itemCombination: true } } },
          });

        const captureResult = await captureOrder(input.orderID);

        for (const item of orderedItems) {
          await prisma.itemCombination.update({
            where: { id: item.itemCombinationId, stock: { not: null } },
            data: { stock: { decrement: 1 } },
          });
        }

        if (captureResult === "response_did_not_match_schema") {
          // TODO: How to proceed here?
        } else {
          const email =
            captureResult.payment_source?.paypal?.email_address ??
            captureResult.payer?.email_address ??
            "";
          const firstName =
            captureResult.payment_source?.paypal?.name?.given_name ??
            captureResult.payer?.name?.given_name ??
            "";
          const lastName =
            captureResult.payment_source?.paypal?.name?.surname ??
            captureResult.payer?.name?.surname ??
            "";
          const externalId =
            captureResult.payment_source?.paypal?.account_id ??
            captureResult.payer?.payer_id ??
            "";
          const phone = "";

          const shippingAddress: Prisma.CustomerAddressCreateWithoutInvoiceCustomerInput =
            {
              fullName:
                captureResult.purchase_units?.[0]?.shipping?.name?.full_name ??
                "",
              addressLine1:
                captureResult.purchase_units?.[0]?.shipping?.address
                  ?.address_line_1 ?? "",
              addressLine2:
                captureResult.purchase_units?.[0]?.shipping?.address
                  ?.address_line_2,
              postalCode:
                captureResult.purchase_units?.[0]?.shipping?.address
                  ?.postal_code ?? "",
              city:
                captureResult.purchase_units?.[0]?.shipping?.address
                  ?.admin_area_2 ?? "",
              country:
                captureResult.purchase_units?.[0]?.shipping?.address
                  ?.country_code ?? "",
            };

          const customer: Prisma.ShopCustomerCreateWithoutOrderInput = {
            email,
            firstName,
            lastName,
            externalId,
            phone,
            invoiceAddress: {
              // For paypal we always get the same address for shipping and invoicing
              create: shippingAddress,
            },
            shippingAddress: {
              create: shippingAddress,
            },
          };

          await prisma.shopOrder.update({
            where: { id: internalOrderId },
            data: {
              status: "COMPLETED",
              customer: {
                upsert: {
                  create: customer,
                  update: customer,
                },
              },
            },
          });

          return true;
        }
      } catch (e) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause: e });
      }
    }),
});
