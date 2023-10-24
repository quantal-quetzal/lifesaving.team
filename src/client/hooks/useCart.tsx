import { CartItem, Customer } from "@/utils/cart/types";
import { useAtom } from "jotai";
import { focusAtom } from "jotai-optics";
import { atomWithStorage } from "jotai/utils";
import { useRouter } from "next/router";
import { useMemo } from "react";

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

  const removeItem = (uid: string) => {
    const index = items?.findIndex((i) => i.uid === uid);
    if (index !== undefined && index !== -1) {
      const newItems = [...(items ?? [])];
      newItems.splice(index, 1);
      setItems(newItems);
    }
  };

  return {
    shopSlug,
    items,
    addItem,
    removeItem,
    clear: () => setItems([]),
  };
};
