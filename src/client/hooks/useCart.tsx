import { ItemCombination, ItemSize, ItemVariant } from "@prisma/client";
import { useAtom } from "jotai";
import { focusAtom } from "jotai-optics";
import { atomWithStorage } from "jotai/utils";
import { useRouter } from "next/router";
import { useMemo } from "react";

export type CartItem = Pick<ItemCombination, "id" | "price" | "itemId"> & {
  name: string;
  size: ItemSize;
  variant: ItemVariant;
};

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

const customerAtom = atomWithStorage<Customer>("customer", {
  shippingInfo: {
    fullName: "",
    addressLine1: "",
    addressLine2: "",
    postalCode: "",
    city: "",
    phone: "",
    email: "",
  },
  carts: [],
});

export const useCart = () => {
  const router = useRouter();
  const { shopSlug } = router.query;

  const itemsAtom = focusAtom(customerAtom, (optic) =>
    optic
      .prop("carts")
      .find((cart) => cart.shopSlug === shopSlug)
      .prop("items")
  );
  const [customer, setCustomer] = useAtom(customerAtom);
  const [items, setItems] = useAtom(useMemo(() => itemsAtom, [shopSlug]));

  if (!shopSlug || typeof shopSlug !== "string") return undefined;

  let cart = customer.carts.find((c) => c.shopSlug === shopSlug)!;
  if (!cart) {
    cart = {
      shopSlug,
      items: [],
    };
    setCustomer({
      carts: [...customer.carts, cart],
      shippingInfo: customer.shippingInfo,
    });
  }

  const addItem = (item: CartItem) => setItems([...(items ?? []), item]);

  const removeItem = (id: number) => {
    const index = items?.findIndex((i) => i.id === id);
    if (index !== undefined && index !== -1) {
      const newItems = [...(items ?? [])];
      newItems.splice(index, 1);
      setItems(newItems);
    }
  };

  return {
    items,
    addItem,
    removeItem,
  };
};
