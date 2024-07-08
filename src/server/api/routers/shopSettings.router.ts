import { prisma } from "@/server/db";
import { getPresignedGetUrl, getPresignedPutUrl } from "@/server/s3/s3";
import { DeliveryNoteData, fillPDF } from "@/server/shop/deliveryNote";
import { ContentType } from "@/utils/contentTypes";
import { ShopOrderStatus } from "@prisma/client";
import * as csv from "csv-stringify/sync";
import { format } from "date-fns";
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
    .input(z.object({ id: z.bigint() }))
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
        shopId: z.bigint(),
        filter: z
          .object({
            status: z.array(z.nativeEnum(ShopOrderStatus)).optional(),
            fromDate: z.date().optional(),
            untilDate: z.date().optional(),
          })
          .optional(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const orders = await prisma.shopOrder.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
          status: { in: input.filter?.status },
          date: { gte: input.filter?.fromDate, lte: input.filter?.untilDate },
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
              dlrgManagerMembershipNumber: true,
            },
          },
        },
      });

      return orders;
    }),
  getItemById: organizationOwnerProcedure
    .input(
      z.object({
        itemId: z.bigint(),
      }),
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
        shopId: z.bigint(),
        filter: z.object({}).optional(),
      }),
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
    .input(z.object({ shopId: z.bigint() }))
    .query(async ({ input, ctx }) => {
      return await prisma.itemVariant.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
        },
      });
    }),
  allItemSizes: organizationOwnerProcedure
    .input(z.object({ shopId: z.bigint() }))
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
        itemId: z.bigint(),
        sizeId: z.bigint(),
        variantId: z.bigint(),
        price: z.number().nonnegative(),
        stock: z.union([z.number().int(), z.literal(null)]),
      }),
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
        shopId: z.bigint(),
        name: z.string().nonempty(),
        description: z.string().nonempty(),
        imageUrl: z.string(),
      }),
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
        itemId: z.bigint(),
        name: z.string().nonempty(),
        description: z.string().nonempty(),
        imageUrl: z.string(),
      }),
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
  allBulkSales: organizationOwnerProcedure
    .input(z.object({ shopId: z.bigint() }))
    .query(async ({ input, ctx }) => {
      const bulkSales = await prisma.bulkSale.findMany({
        where: {
          shop: { id: input.shopId, organizationId: ctx.organizationId },
        },
        select: {
          id: true,
          name: true,
          description: true,
          start: true,
          end: true,
        },
      });

      return bulkSales;
    }),
  setCustomerDlrgManagerMembershipNumber: organizationOwnerProcedure
    .input(
      z.object({
        customerId: z.bigint(),
        dlrgManagerMembershipNumber: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.shopCustomer.update({
        where: {
          order: { some: { shop: { organizationId: ctx.organizationId } } },
          id: input.customerId,
        },
        data: {
          dlrgManagerMembershipNumber: input.dlrgManagerMembershipNumber,
        },
      });
    }),
  customersByOrderIds: organizationOwnerProcedure
    .input(z.object({ orderIds: z.array(z.number()) }))
    .query(async ({ input, ctx }) => {
      const orders = await prisma.shopOrder.findMany({
        where: {
          shop: { organizationId: ctx.organizationId },
          id: { in: input.orderIds },
        },
        select: {
          id: true,
          customer: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              invoiceAddress: true,
              dlrgManagerMembershipNumber: true,
            },
          },
        },
      });
      return orders;
    }),
  export: createTRPCRouter({
    artikelliste: organizationOwnerProcedure
      .input(z.object({ orderIds: z.array(z.bigint()) }))
      .mutation(async ({ input, ctx }) => {
        const orders = await prisma.shopOrder.findMany({
          where: {
            shop: { organizationId: ctx.organizationId },
            id: { in: input.orderIds },
          },
          select: {
            id: true,
            orderedItems: {
              select: {
                id: true,
                item: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                price: true,
                size: true,
                variant: true,
              },
            },
          },
        });

        const entries: {
          index: number;
          name: string;
          variant: string;
          size: string;
          count: number;
        }[] = [];

        let index = 0;
        for (const order of orders) {
          for (const orderedItem of order.orderedItems) {
            const existingEntry = entries.find(
              (entry) =>
                entry.name === orderedItem.item.name &&
                entry.size === orderedItem.size.label &&
                entry.variant === orderedItem.variant.label,
            );

            if (existingEntry) {
              existingEntry.count += 1;
            } else {
              entries.push({
                index: index++,
                count: 1,
                name: orderedItem.item.name,
                size: orderedItem.size.label,
                variant: orderedItem.variant.label,
              });
            }
          }
        }

        const csvString = csv.stringify(entries, {
          header: true,
          columns: {
            index: "Lfd.Nr.",
            name: "Name",
            variant: "Variante",
            size: "Größe",
            count: "Anzahl",
          },
        });

        const { key, url: putUrl } = await getPresignedPutUrl({
          folder: "shop",
          mime: ContentType.CSV,
          organizationId: ctx.organizationId,
        });

        // Use 'fetch' to upload csvString to the given putUrl
        const response = await fetch(putUrl, {
          method: "PUT",
          headers: { "Content-Type": ContentType.CSV },
          body: csvString,
        });

        if (!response.ok) {
          console.error(await response.text());
          throw new Error("Failed to upload CSV");
        }

        const url = await getPresignedGetUrl({
          key,
          downloadFileName: "artikelliste.csv",
        });
        return url;
      }),
    invoicesCsv: organizationOwnerProcedure
      .input(
        z.object({
          orderIds: z.array(z.bigint()),
          rechnung: z.object({
            bezeichnung: z.string(),
            datum: z.date(),
            zahlungsziel: z.number(),
            ust: z.number().default(0),
            rechnungsvermerk: z.string().default(""),
            buchhaltungskonto: z.string().default(""),
            steuerschluessel: z.string().default(""),
            kostenstelle: z.string().default(""),
            auswertungskennziffer: z.string().default(""),
          }),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const orders = await prisma.shopOrder.findMany({
          where: {
            shop: { organizationId: ctx.organizationId },
            id: { in: input.orderIds },
          },
          select: {
            id: true,
            customer: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                invoiceAddress: true,
                dlrgManagerMembershipNumber: true,
              },
            },
            orderedItems: {
              select: {
                id: true,
                item: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                  },
                },
                price: true,
                size: true,
                variant: true,
              },
            },
          },
        });

        type InvoiceEntry = {
          mitgliedsnummer: string;
          datensatztyp: "2" | "3"; // '2' for Invoice, '3' for Credit Note
          rechnungsinkrement: string;
          rechnungsbezeichnung: string;
          datum: string; // Date in format 'YYYY-MM-DD'
          positionsinkrement: string;
          positionsbezeichnung: string;
          positionsbeschreibung: string;
          menge: number;
          einzelPreisBrutto: number;
          inkasso: "1" | "2"; // '1' for Transfer, '2' for Direct Debit
          zustellung: "1" | "2"; // '1' for Mail, '2' for Email
          zahlungsziel: number;
          intervall: number; // In months
          termin: string; // Date in format 'YYYY-MM-DD'
          faelligkeit: string; // Date in format 'YYYY-MM-DD'
          ende: string; // Date in format 'YYYY-MM-DD'
          ust: number;
          rechnungsvermerk: string;
          spendenfaehig: "0" | "1";
          spendenart: string;
          buchhaltungskonto?: string;
          steuerschluessel?: string;
          kostenstelle?: string;
          auswertungskennziffer: string;
          nachlass?: number;
          nachlassgrund?: string;
          empfaengerEmail?: string;
          zusatzinformationen?: string;
        };

        const entries: InvoiceEntry[] = [];

        let orderIndex = 1;
        let posIndex = 1;
        for (const order of orders) {
          for (const orderedItem of order.orderedItems) {
            entries.push({
              mitgliedsnummer:
                order.customer?.dlrgManagerMembershipNumber ?? "",
              datensatztyp: "2",
              rechnungsinkrement: orderIndex + "",
              rechnungsbezeichnung: input.rechnung.bezeichnung,
              datum: format(input.rechnung.datum, "dd.MM.yyyy"),
              positionsinkrement: posIndex + "",
              positionsbezeichnung: `${orderedItem.item.name}, ${orderedItem.variant.label}, ${orderedItem.size.label}`,
              positionsbeschreibung: "",
              menge: 1,
              einzelPreisBrutto: orderedItem.price,
              inkasso: "1",
              zustellung: "2",
              zahlungsziel: input.rechnung.zahlungsziel,
              intervall: 0,
              termin: format(input.rechnung.datum, "dd.MM.yyyy"),
              faelligkeit: format(input.rechnung.datum, "dd.MM.yyyy"),
              ende: "31.12.2099",
              ust: input.rechnung.ust,
              rechnungsvermerk: input.rechnung.rechnungsvermerk,
              spendenfaehig: "0",
              spendenart: "",
              buchhaltungskonto: input.rechnung.buchhaltungskonto,
              steuerschluessel: input.rechnung.steuerschluessel,
              kostenstelle: input.rechnung.kostenstelle,
              auswertungskennziffer: input.rechnung.auswertungskennziffer,
              nachlass: 0,
              nachlassgrund: "",
              empfaengerEmail: order.customer?.email,
              zusatzinformationen: "",
            });
            posIndex++;
          }
          orderIndex++;
          posIndex = 1;
        }

        const columns: Record<keyof InvoiceEntry, string> = {
          mitgliedsnummer: "Mitgliedsnummer",
          datensatztyp: "Datensatztyp",
          rechnungsinkrement: "Rechnungsinkrement",
          rechnungsbezeichnung: "Rechnungsbezeichnung",
          datum: "Datum",
          positionsinkrement: "Positionsinkrement",
          positionsbezeichnung: "Positionsbezeichnung",
          positionsbeschreibung: "Positionsbeschreibung",
          menge: "Menge",
          einzelPreisBrutto: "Einzelpreis(Brutto)",
          inkasso: "Inkasso",
          zustellung: "Zustellung",
          zahlungsziel: "Zahlungsziel",
          intervall: "Intervall",
          termin: "Termin",
          faelligkeit: "Fälligkeit",
          ende: "Ende",
          ust: "Mwst",
          rechnungsvermerk: "Rechnungsvermerk",
          spendenfaehig: "Spendenfähig",
          spendenart: "Spendenart",
          buchhaltungskonto: "Buchhaltungskonto",
          steuerschluessel: "Steuerschlüssel",
          kostenstelle: "Kostenstelle",
          auswertungskennziffer: "Auswertungskennziffer",
          nachlass: "Nachlass",
          nachlassgrund: "Nachlassgrund",
          empfaengerEmail: "Empfänger-Email",
          zusatzinformationen: "Zusatzinformationen",
        };

        const csvString = csv.stringify(entries, {
          header: true,
          delimiter: ";",
          quoted: false,
          encoding: "utf-8",
          bom: true,
          record_delimiter: "windows",
          columns,
        });

        const { key, url: putUrl } = await getPresignedPutUrl({
          folder: "shop",
          mime: ContentType.CSV,
          organizationId: ctx.organizationId,
        });

        // Use 'fetch' to upload csvString to the given putUrl
        const response = await fetch(putUrl, {
          method: "PUT",
          headers: { "Content-Type": ContentType.CSV },
          body: csvString,
        });

        if (!response.ok) {
          console.error(await response.text());
          throw new Error("Failed to upload CSV");
        }

        const url = await getPresignedGetUrl({
          key,
          downloadFileName: "invoices.csv",
        });
        return url;
      }),
    deliveryNotes: organizationOwnerProcedure
      .input(z.object({ orderIds: z.array(z.bigint()) }))
      .mutation(async ({ input, ctx }) => {
        const orders = await prisma.shopOrder.findMany({
          where: {
            shop: { organizationId: ctx.organizationId },
            id: { in: input.orderIds },
          },
          select: {
            id: true,
            date: true,
            customer: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                invoiceAddress: true,
                dlrgManagerMembershipNumber: true,
              },
            },
            orderedItems: {
              select: {
                id: true,
                item: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                  },
                },
                price: true,
                size: true,
                variant: true,
              },
            },
          },
        });

        const deliveryNotes: DeliveryNoteData[] = [];
        for (const order of orders) {
          deliveryNotes.push({
            sender:
              "DLRG Neuenkirchen/Wettringen e.V. | Tulpenstr. 2 | 48485 Neuenkirchen",
            customerName: [order.customer?.firstName, order.customer?.lastName]
              .filter(Boolean)
              .join(" "),
            customerAddress: order.customer?.invoiceAddress.addressLine1 ?? "",
            customerCity: [
              order.customer?.invoiceAddress.postalCode,
              order.customer?.invoiceAddress.city,
            ]
              .filter(Boolean)
              .join(" "),
            customerNumber: order.customer?.dlrgManagerMembershipNumber ?? "",
            date: format(new Date(), "dd.MM.yyyy"),
            orderDate: format(order.date, "dd.MM.yyyy"),
            items: order.orderedItems.map((item, index) => ({
              position: index + 1,
              quantity: 1,
              description: `${item.item.name}, ${item.variant.label}, Gr. ${item.size.label}`,
            })),
          });
        }

        const bytes = await fillPDF(deliveryNotes);

        const { key, url: putUrl } = await getPresignedPutUrl({
          folder: "shop",
          mime: ContentType.PDF,
          organizationId: ctx.organizationId,
        });

        // Use 'fetch' to upload csvString to the given putUrl
        const response = await fetch(putUrl, {
          method: "PUT",
          headers: { "Content-Type": ContentType.PDF },
          body: bytes,
        });

        if (!response.ok) {
          console.error(await response.text());
          throw new Error("Failed to upload CSV");
        }

        const url = await getPresignedGetUrl({
          key,
          downloadFileName: "lieferscheine.pdf",
        });
        return url;
      }),
  }),
});
