import { env } from "@/env.mjs";
import { prisma } from "@/server/db";
import type {
  CreateOrderActions,
  CreateOrderData,
  OnApproveActions,
  OnApproveData,
} from "@paypal/paypal-js";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";

const createOrderDataSchema: z.ZodType<CreateOrderData> = z.any();
const onApproveDataSchema: z.ZodType<OnApproveData> = z.any();
const createOrderActionsSchema: z.ZodType<CreateOrderActions> = z.any();
const onApproveActionsSchema: z.ZodType<OnApproveActions> = z.any();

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
        data: createOrderDataSchema,
        actions: createOrderActionsSchema,
        cart: z.object({
          items: z.array(
            z.object({
              name: z.string(),
              price: z.number(),
            })
          ),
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

/**
 * Generate an OAuth 2.0 access token for authenticating with PayPal REST APIs.
 * @see https://developer.paypal.com/docs/checkout/standard/integrate/#link-knowbeforeyoucode
 * @see https://developer.paypal.com/api/rest/authentication/
 */
const generateAccessToken = async () => {
  try {
    if (!env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
      throw new Error("MISSING_API_CREDENTIALS");
    }
    const auth = Buffer.from(
      env.NEXT_PUBLIC_PAYPAL_CLIENT_ID + ":" + env.PAYPAL_CLIENT_SECRET
    ).toString("base64");

    const response = await fetch(`${env.PAYPAL_URL}/v1/oauth2/token`, {
      method: "POST",
      body: "grant_type=client_credentials",
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });
    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error("Failed to generate Access Token:", error);
  }
};

/**
 * Create an order to start the transaction.
 * @see https://developer.paypal.com/docs/api/orders/v2/#orders_create
 */
const createOrder = async (cart: PurchaseUnit) => {
  // use the cart information passed from the front-end to calculate the purchase unit details
  console.log(
    "shopping cart information passed from the frontend createOrder() callback:",
    cart
  );
  const accessToken = await generateAccessToken();
  const url = `${env.PAYPAL_URL}/v2/checkout/orders`;
  const payload = {
    intent: "CAPTURE",
    purchase_units: [cart],
  };

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      // Uncomment one of these to force an error for negative testing (in sandbox mode only). Documentation:
      // https://developer.paypal.com/tools/sandbox/negative-testing/request-headers/
      // "PayPal-Mock-Response": '{"mock_application_codes": "MISSING_REQUIRED_PARAMETER"}'
      // "PayPal-Mock-Response": '{"mock_application_codes": "PERMISSION_DENIED"}'
      // "PayPal-Mock-Response": '{"mock_application_codes": "INTERNAL_SERVER_ERROR"}'
    },
    method: "POST",
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

/**
 * Capture payment for the created order to complete the transaction.
 * @see https://developer.paypal.com/docs/api/orders/v2/#orders_capture
 */
const captureOrder = async (orderID: string) => {
  const accessToken = await generateAccessToken();
  const url = `${env.PAYPAL_URL}/v2/checkout/orders/${orderID}/capture`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      // Uncomment one of these to force an error for negative testing (in sandbox mode only). Documentation:
      // https://developer.paypal.com/tools/sandbox/negative-testing/request-headers/
      // "PayPal-Mock-Response": '{"mock_application_codes": "INSTRUMENT_DECLINED"}'
      // "PayPal-Mock-Response": '{"mock_application_codes": "TRANSACTION_REFUSED"}'
      // "PayPal-Mock-Response": '{"mock_application_codes": "INTERNAL_SERVER_ERROR"}'
    },
  });
  return handleResponse(response);
};

async function handleResponse(response: Response) {
  try {
    const jsonResponse = await response.json();
    console.log({ jsonResponse: JSON.stringify(jsonResponse, null, 2) });

    return {
      jsonResponse,
      httpStatusCode: response.status,
    };
  } catch (err) {
    const errorMessage = await response.text();
    throw new Error(errorMessage);
  }
}

type PurchaseUnit = {
  reference_id?: string;
  amount: {
    currency_code: string;
    value: string;
    breakdown?: {
      item_total?: {
        currency_code: string;
        value: string;
      };
      shipping?: {
        currency_code: string;
        value: string;
      };
      handling?: {
        currency_code: string;
        value: string;
      };
      tax_total?: {
        currency_code: string;
        value: string;
      };
      insurance?: {
        currency_code: string;
        value: string;
      };
      shipping_discount?: {
        currency_code: string;
        value: string;
      };
      discount?: {
        currency_code: string;
        value: string;
      };
    };
  };
  description?: string;
  custom_id?: string;
  invoice_id?: string;
  soft_descriptor?: string;
  items?: Array<{
    name: string;
    description?: string;
    sku?: string;
    unit_amount: {
      currency_code: string;
      value: string;
    };
    tax?: {
      currency_code: string;
      value: string;
    };
    quantity: string;
    category?: "DIGITAL_GOODS" | "PHYSICAL_GOODS";
  }>;
  shipping?: {
    method?: string;
    name: {
      full_name: string;
    };
    address: {
      address_line_1: string;
      address_line_2?: string;
      admin_area_1?: string; // State/Province/Region
      admin_area_2?: string; // City
      postal_code?: string;
      country_code: string;
    };
  };
  // ... other fields based on specific use-case
};
