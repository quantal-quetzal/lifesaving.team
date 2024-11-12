import { prisma } from "@/server/db";

export const isItemAvailable = async ({
  itemId,
  date = new Date(),
}: {
  itemId: string;
  date?: Date;
}): Promise<false | "BULK" | "GENERAL"> => {
  // Fetch the item with the provided itemId from the database.
  const item = await prisma.item.findUnique({
    where: { id: itemId },
    select: {
      id: true,
      generalAvailabilityStart: true,
      generalAvailabilityEnd: true,
      bulkSales: {
        select: {
          bulkSale: {
            select: {
              start: true,
              end: true,
            },
          },
        },
      },
    },
  });

  // Check if the item exists.
  if (!item) {
    throw new Error("Item not found");
  }

  // Check for general availability.
  if (
    item.generalAvailabilityStart &&
    item.generalAvailabilityStart <= date &&
    (!item.generalAvailabilityEnd || item.generalAvailabilityEnd >= date)
  ) {
    return "GENERAL";
  }

  // Check if the item is part of a bulk sale that's currently active.
  for (let bulkSaleMapping of item.bulkSales) {
    if (
      bulkSaleMapping.bulkSale.start <= date &&
      bulkSaleMapping.bulkSale.end >= date
    ) {
      return "BULK";
    }
  }

  // If none of the above conditions is met, the item is not available.
  return false;
};

export const getAvailableItems = async ({
  shopSlug,
  date = new Date(),
}: {
  shopSlug: string;
  date?: Date;
}) => {
  // Fetch the shop and its items based on the provided shopSlug, with explicit selection.
  const shop = await prisma.shop.findUnique({
    where: { slug: shopSlug },
    select: {
      id: true,
      slug: true,
      items: {
        where: {
          OR: [
            {
              generalAvailabilityStart: {
                lte: date,
              },
              generalAvailabilityEnd: {
                gte: date,
              },
            },
            {
              generalAvailabilityStart: {
                lte: date,
              },
              generalAvailabilityEnd: null,
            },
            {
              bulkSales: {
                some: {
                  bulkSale: {
                    start: {
                      lte: date,
                    },
                    end: {
                      gte: date,
                    },
                  },
                },
              },
            },
          ],
        },
        select: {
          id: true,
          name: true,
          description: true,
          images: true,
          bulkSales: {
            select: {
              bulkSale: {
                select: {
                  name: true,
                  description: true,
                  start: true,
                  end: true,
                },
              },
            },
          },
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

  // If the shop doesn't exist, return an appropriate message or error.
  if (!shop) {
    throw new Error("Shop not found");
  }

  return shop.items;
};
