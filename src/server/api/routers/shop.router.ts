import { prisma } from "@/server/db";
import { createTransport } from "@/server/mail/mail";
import { orderCompleteHtml } from "@/server/mail/templates/orderComplete";
import { pleaseConfirmOrderHtml } from "@/server/mail/templates/pleaseConfirmOrder";
import {
  captureOrder,
  createOrder,
  enrichAndCheckCartWithDbInformation,
} from "@/server/paypal/paypal";
import { getAvailableItems } from "@/server/shop/availability";
import { cartItemSchema } from "@/utils/cart/types";
import { createJsonWebToken, validateJsonWebToken } from "@/utils/token";
import { Prisma } from "@prisma/client";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";

export const shopRouter = createTRPCRouter({
  getShopBySlug: publicProcedure
    .input(z.object({ shopSlug: z.string() }))
    .query(async ({ input }) => {
      return await prisma.shop.findUniqueOrThrow({
        where: { slug: input.shopSlug },
        select: {
          id: true,
          organizationId: true,
          name: true,
          slug: true,
          privacyPolicyLink: true,
          termsAndConditionsLink: true,
        },
      });
    }),
  getItemById: publicProcedure
    .input(
      z.object({
        itemId: z.string(),
      }),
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
    .input(z.object({ shopSlug: z.string() }))
    .query(async ({ input }) => {
      return await getAvailableItems({ shopSlug: input.shopSlug });
    }),
  getBulkSale: publicProcedure
    .input(z.object({ shopSlug: z.string() }))
    .query(async ({ input }) => {
      return await prisma.bulkSale.findFirst({
        where: {
          shop: { slug: input.shopSlug },
          end: { gte: new Date() },
        },
        select: {
          id: true,
          start: true,
          end: true,
          name: true,
          description: true,
        },
      });
    }),
  paypal_createOrder: publicProcedure
    .input(
      z.object({
        shopSlug: z.string(),
        cart: z.object({
          items: z.array(cartItemSchema),
        }),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        const { id: shopId } = await prisma.shop.findUniqueOrThrow({
          where: { slug: input.shopSlug },
          select: { id: true },
        });

        const enrichedAndCheckedItems =
          await enrichAndCheckCartWithDbInformation({
            shopId,
            items: input.cart.items,
          });

        const res = await createOrder({
          purchaseItems: enrichedAndCheckedItems.map((item) => ({
            name: item.combinationFromDb.item.name,
            sku: Number(item.combinationFromDb.id),
            description: item.combinationFromDb.item.description,
            quantity: 1,
            price: item.combinationFromDb.price,
          })),
        });

        await prisma.shopOrder.create({
          data: {
            status: "CREATED",
            date: new Date(),
            externalId: "paypal_" + res.jsonResponse.id,
            shop: { connect: { slug: input.shopSlug } },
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
            include: {
              orderedItems: {
                include: {
                  itemCombination: {
                    include: { variant: true, size: true },
                  },
                  item: true,
                },
              },
            },
          });

        const captureResult = await captureOrder(input.orderID);

        for (const item of orderedItems) {
          await prisma.itemCombination.updateMany({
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

          const transport = createTransport();
          const html = orderCompleteHtml({
            supportEmail: "support@neuenkirchen.dlrg.de",
            thanksText:
              "Vielen Dank für deine Bestellung im Online Shop der DLRG Neuenkirchen/Wettringen. Hier noch einmal die Übersicht der bestellten Artikel.",
            items: orderedItems.map((item) => ({
              artNumber: item.itemCombinationId + "",
              description: `${item.item.name}, Gr. ${item.itemCombination.size.label}, ${item.itemCombination.variant.label}`,
              price: item.price,
            })),
            totalAmount: orderedItems.reduce(
              (prev, curr) => prev + curr.price,
              0,
            ),
          });
          await transport.sendMail({
            to: customer.email,
            from: '"Lifesaving Team App" <app@lifesaving.team>',
            subject: "Deine Bestellung",
            html,
          });
          console.log(
            `Order complete mail for order "paypal_${input.orderID}" successfully sent to ${customer.email}.`,
          );

          return true;
        }
      } catch (e) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause: e });
      }
    }),
  invoice_createOrder: publicProcedure
    .input(
      z.object({
        shopSlug: z.string(),
        customer: z.object({
          firstName: z.string().transform((str) => str.trim()),
          lastName: z.string().transform((str) => str.trim()),
          addressLine1: z.string().transform((str) => str.trim()),
          addressLine2: z
            .string()
            .optional()
            .transform((str) => str?.trim()),
          postalCode: z.string().transform((str) => str.trim()),
          city: z.string().transform((str) => str.trim()),
          country: z.string().transform((str) => str.trim()),
          email: z.string().transform((str) => str.trim()),
          phone: z.string().transform((str) => str.trim()),
          termsAccepted: z
            .boolean()
            .refine(
              (value) => value === true,
              "Die AGBs müssen akzeptiert werden.",
            ),
          privacyAccepted: z
            .boolean()
            .refine(
              (value) => value === true,
              "Die Datenschutzbestimmungen müssen akzeptiert werden.",
            ),
        }),
        cart: z.object({
          items: z.array(cartItemSchema),
        }),
      }),
    )
    .mutation(async ({ input }) => {
      if (!input.customer.termsAccepted || !input.customer.privacyAccepted) {
        throw new TRPCError({
          message:
            "The customer needs to accept the terms and conditions as well as the privacy policy.",
          code: "PRECONDITION_FAILED",
        });
      }

      const { id: shopId } = await prisma.shop.findUniqueOrThrow({
        where: { slug: input.shopSlug },
        select: { id: true },
      });

      const enrichedAndCheckedItems = await enrichAndCheckCartWithDbInformation(
        { shopId, items: input.cart.items },
      );

      const order = await prisma.shopOrder.create({
        data: {
          status: "CREATED",
          date: new Date(),
          shop: { connect: { slug: input.shopSlug } },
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

      const email = input.customer.email;
      const firstName = input.customer.firstName;
      const lastName = input.customer.lastName;
      const phone = input.customer.phone;

      const shippingAddress: Prisma.CustomerAddressCreateWithoutInvoiceCustomerInput =
        {
          fullName: [input.customer.firstName, input.customer.lastName]
            .filter(Boolean)
            .join(" "),
          addressLine1: input.customer.addressLine1,
          addressLine2: input.customer.addressLine2,
          postalCode: input.customer.postalCode,
          city: input.customer.city,
          country: input.customer.country,
        };

      const customer: Prisma.ShopCustomerCreateWithoutOrderInput = {
        email,
        firstName,
        lastName,
        phone,
        invoiceAddress: { create: shippingAddress },
        shippingAddress: { create: shippingAddress },
      };

      const updatedOrder = await prisma.shopOrder.update({
        where: { id: order.id },
        data: {
          customer: {
            upsert: {
              create: customer,
              update: customer,
            },
          },
        },
        select: { shop: { select: { slug: true } } },
      });

      const token = createJsonWebToken({
        id: order.id + "",
        action: "confirm-order",
      });

      const confirmationLink = `https://lifesaving.team/shop/${updatedOrder.shop.slug}/confirm-order?token=${token}`;

      const transport = createTransport();
      const html = pleaseConfirmOrderHtml({
        confirmationLink,
        supportEmail: "support@neuenkirchen.dlrg.de",
        items: enrichedAndCheckedItems.map((item) => ({
          artNumber: item.itemCombinationId + "",
          description: `${item.combinationFromDb.item.name}, Gr. ${item.combinationFromDb.size.label}, ${item.combinationFromDb.variant.label}`,
          price: item.combinationFromDb.price,
        })),
        totalAmount: enrichedAndCheckedItems.reduce(
          (prev, curr) => prev + curr.combinationFromDb.price,
          0,
        ),
      });
      await transport.sendMail({
        to: customer.email,
        from: '"Lifesaving Team App" <app@lifesaving.team>',
        subject: "Bitte bestätige deine Bestellung",
        html,
      });

      return true;
    }),
  confirmOrder: publicProcedure
    .input(z.object({ token: z.any() }))
    .mutation(async ({ input }) => {
      return await confirmOrder({ token: input.token });
    }),
});

export const confirmOrder = async ({ token }: { token: unknown }) => {
  if (typeof token !== "string") return false;
  const validationResponse = validateJsonWebToken({
    tokenToValidate: token,
    expectedAction: "confirm-order",
  });

  if (validationResponse.success) {
    const existingCompletedOrder = await prisma.shopOrder.findUnique({
      where: { id: validationResponse.data.id, status: "COMPLETED" },
      select: { id: true },
    });
    if (existingCompletedOrder) return true;

    const existingOrder = await prisma.shopOrder.findUnique({
      where: { id: validationResponse.data.id, status: "CREATED" },
      select: { id: true },
    });
    if (!existingOrder) return false;

    const updatedOrder = await prisma.shopOrder.update({
      where: { id: existingOrder.id },
      data: { status: "COMPLETED" },
      select: {
        customer: { select: { email: true } },
        orderedItems: {
          select: {
            item: { select: { name: true } },
            itemCombinationId: true,
            itemCombination: { select: { size: true, variant: true } },
            price: true,
          },
        },
      },
    });

    for (const item of updatedOrder.orderedItems) {
      await prisma.itemCombination.updateMany({
        where: { id: item.itemCombinationId, stock: { not: null } },
        data: { stock: { decrement: 1 } },
      });
    }

    const transport = createTransport();
    const html = orderCompleteHtml({
      supportEmail: "support@neuenkirchen.dlrg.de",
      thanksText:
        "Vielen Dank für deine Bestellung im Online Shop der DLRG Neuenkirchen/Wettringen. Hier noch einmal die Übersicht der bestellten Artikel.",
      items: updatedOrder.orderedItems.map((item) => ({
        artNumber: item.itemCombinationId + "",
        description: `${item.item.name}, Gr. ${item.itemCombination.size.label}, ${item.itemCombination.variant.label}`,
        price: item.price,
      })),
      totalAmount: updatedOrder.orderedItems.reduce(
        (prev, curr) => prev + curr.price,
        0,
      ),
    });
    await transport.sendMail({
      to: updatedOrder.customer?.email,
      from: '"Lifesaving Team App" <app@lifesaving.team>',
      subject: "Deine Bestellung ist bestätigt",
      html,
    });

    return true;
  } else {
    return false;
  }
};
