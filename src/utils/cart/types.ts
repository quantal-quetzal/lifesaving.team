import { z } from "zod";

/**
 * CartItem schema representation.
 *
 * This schema represents a cart item, capturing the user's original selections
 * and allows for faster preview and potential warnings on changes.
 */
export const cartItemSchema = z.object({
  uid: z.string(),
  itemId: z.string(),
  itemCombinationId: z.string(),
  originalSelection: z.object({
    images: z
      .array(
        z.object({
          src: z.string().nullable(),
          alt: z.string().nullish(),
        }),
      )
      .optional(),
    name: z.string(),
    description: z.string(),
    price: z.number(),
    size: z.object({
      id: z.string(),
      label: z.string(),
    }),
    variant: z.object({
      id: z.string(),
      label: z.string(),
    }),
  }),
});

export type CartItem = z.infer<typeof cartItemSchema>;

/** Values that the user originally saw and selected when he/she put the item in the cart.
 *  The actual values are in the combination, but this way we can preview them faster
 *  and possibly warn the user when price etc. have changed in the meantime. */

export type Cart = {
  shopSlug: string;
  items: Array<CartItem>;
};

export type ShippingInfo = {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  postalCode: string;
  city: string;
  phone: string;
  email: string;
};

export type Customer = {
  shippingInfo: ShippingInfo;
  carts: Array<Cart>;
};
