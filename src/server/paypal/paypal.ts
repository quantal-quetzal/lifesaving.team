import { env } from "@/env.mjs";
import {
  COMBINATION_CURRENTLY_UNAVAILABLE,
  COMBINATION_NOT_FOUND,
  COMBINATION_OUT_OF_STOCK,
  ITEM_OF_WRONG_SHOP,
  PRICE_CHANGED,
  SIZE_CHANGED,
  VARIANT_CHANGED,
} from "@/utils/cart/shopErrors";
import { CartItem } from "@/utils/cart/types";
import { z } from "zod";
import { prisma } from "../db";
import { isItemAvailable } from "../shop/availability";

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
      env.NEXT_PUBLIC_PAYPAL_CLIENT_ID + ":" + env.PAYPAL_CLIENT_SECRET,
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
export const createOrder = async ({
  purchaseItems,
}: {
  purchaseItems: PurchaseItem[];
}) => {
  const CURRENCY_EUR = "EUR";
  const itemValueTotal = purchaseItems.reduce(
    (prev, curr) => prev + curr.price,
    0,
  );
  const purchase_unit: PurchaseUnit = {
    shipping: {
      method: "pickup",
    },
    amount: {
      currency_code: CURRENCY_EUR,
      value: itemValueTotal + "",
      breakdown: {
        item_total: {
          currency_code: CURRENCY_EUR,
          value: itemValueTotal + "",
        },
      },
    },
    items: purchaseItems.map((i) => ({
      name: i.name,
      sku: i.sku + "",
      description: i.description,
      quantity: i.quantity + "",
      unit_amount: {
        currency_code: CURRENCY_EUR,
        value: i.price + "",
      },
    })),
  };

  const accessToken = await generateAccessToken();
  const url = `${env.PAYPAL_URL}/v2/checkout/orders`;
  const payload = {
    intent: "CAPTURE",
    purchase_units: [purchase_unit],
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

export const enrichAndCheckCartWithDbInformation = async ({
  shopId,
  items,
}: {
  shopId: string;
  items: CartItem[];
}) => {
  const combinationsFromDb = await prisma.itemCombination.findMany({
    where: { id: { in: items.map((i) => i.itemCombinationId) } },
    include: { size: true, variant: true, item: true },
  });

  const enrichedItems = items.map((item) => ({
    ...item,
    combinationFromDb: combinationsFromDb.find(
      (c) => c.id === item.itemCombinationId,
    ),
  }));

  if (
    enrichedItems.some((item) => item.combinationFromDb?.item.shopId !== shopId)
  ) {
    throw new Error(ITEM_OF_WRONG_SHOP);
  }

  for (const enrichedItem of enrichedItems) {
    const { originalSelection, combinationFromDb } = enrichedItem;
    if (!combinationFromDb) {
      throw new Error(COMBINATION_NOT_FOUND);
    }

    if (!isItemAvailable({ itemId: combinationFromDb.itemId })) {
      throw new Error(COMBINATION_CURRENTLY_UNAVAILABLE);
    }

    if (
      combinationFromDb.stock !== null &&
      combinationFromDb.stock <
        items.filter((i) => i.itemCombinationId === combinationFromDb.id).length
    ) {
      console.log({
        id: combinationFromDb.id,
        db_stock: combinationFromDb.stock,
        in_cart: items.filter(
          (i) => i.itemCombinationId === combinationFromDb.id,
        ).length,
      });

      throw new Error(COMBINATION_OUT_OF_STOCK);
    }

    if (originalSelection.price !== combinationFromDb.price) {
      throw new Error(PRICE_CHANGED);
    }

    if (
      originalSelection.variant.id !== combinationFromDb.variant.id ||
      originalSelection.variant.label !== combinationFromDb.variant.label
    ) {
      throw new Error(VARIANT_CHANGED);
    }

    if (
      originalSelection.size.id !== combinationFromDb.size.id ||
      originalSelection.size.label !== combinationFromDb.size.label
    ) {
      throw new Error(SIZE_CHANGED);
    }
  }

  return enrichedItems.map((e) => ({
    ...e,
    combinationFromDb: e.combinationFromDb!,
  }));
};

/**
 * Capture payment for the created order to complete the transaction.
 * @see https://developer.paypal.com/docs/api/orders/v2/#orders_capture
 */
export const captureOrder = async (orderID: string) => {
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

  const { jsonResponse, httpStatusCode } = await handleResponse(response);
  const parsed = captureOrderResponseSchema.safeParse(jsonResponse);

  if (parsed.success) {
    return parsed.data;
  } else if (httpStatusCode >= 200 && httpStatusCode < 300) {
    console.error(
      "order payment captured but response could not be parsed",
      jsonResponse,
    );
    return "response_did_not_match_schema";
  } else {
    throw new Error("order payment could not be captured", jsonResponse);
  }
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

export type PurchaseItem = {
  name: string;
  description: string;
  sku?: string | number;
  price: number;
  quantity: number;
  category?: "DIGITAL_GOODS" | "PHYSICAL_GOODS";
};

export type PurchaseUnit = {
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
    name?: {
      full_name: string;
    };
    address?: {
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

const amountSchema = z.object({
  currency_code: z.string().optional(),
  value: z.string().transform<number>(parseFloat).optional(),
});

const captureSchema = z.object({
  id: z.string().optional(),
  status: z.literal("COMPLETED").or(z.string()),
  amount: amountSchema.optional(),
  final_capture: z.boolean().optional(),
  seller_protection: z
    .object({
      status: z.string().optional(),
      dispute_categories: z.array(z.string()).optional(),
    })
    .optional(),
  seller_receivable_breakdown: z
    .object({
      gross_amount: amountSchema.optional(),
      paypal_fee: amountSchema.optional(),
      net_amount: amountSchema.optional(),
    })
    .optional(),
  create_time: z.string().optional(),
  update_time: z.string().optional(),
});

const addressSchema = z.object({
  country_code: z.string().optional(),
  address_line_1: z.string().optional(),
  address_line_2: z.string().optional(),
  admin_area_2: z.string().optional(),
  postal_code: z.string().optional(),
});

const purchaseUnitSchema = z.object({
  reference_id: z.string().optional(),
  shipping: z
    .object({
      name: z
        .object({
          full_name: z.string().optional(),
        })
        .optional(),
      address: addressSchema.optional(),
    })
    .optional(),
  payments: z
    .object({
      captures: z.array(captureSchema).optional(),
    })
    .optional(),
});

const paymentSourceSchema = z.object({
  paypal: z
    .object({
      email_address: z.string().optional(),
      account_id: z.string().optional(),
      account_status: z.string().optional(),
      name: z
        .object({
          given_name: z.string().optional(),
          surname: z.string().optional(),
        })
        .optional(),
      address: addressSchema.optional(),
    })
    .optional(),
});

const captureOrderResponseSchema = z.object({
  id: z.string(),
  status: z.literal("COMPLETED").or(z.string()),
  payment_source: paymentSourceSchema.optional(),
  purchase_units: z.array(purchaseUnitSchema).optional(),
  payer: z
    .object({
      name: z
        .object({
          given_name: z.string().optional(),
          surname: z.string().optional(),
        })
        .optional(),
      email_address: z.string().optional(),
      payer_id: z.string().optional(),
      address: addressSchema.optional(),
    })
    .optional(),
});
