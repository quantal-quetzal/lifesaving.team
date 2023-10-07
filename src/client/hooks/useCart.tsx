import { useAtom } from "jotai";
import { focusAtom } from "jotai-optics";
import { atomWithStorage } from "jotai/utils";
import { useRouter } from "next/router";
import { useMemo } from "react";

export type CartItem = {
  itemId: number;
  size: string | null;
  variant: string | null;
};

export type Cart = {
  shopSlug: string;
  items: Array<CartItem>;
};

export type Carts = {
  allCarts: Array<Cart>;
};

const cartsAtom = atomWithStorage<Carts>("carts", { allCarts: [] });

export const useCart = () => {
  const router = useRouter();
  const { shopSlug } = router.query;

  const itemsAtom = focusAtom(cartsAtom, (optic) =>
    optic
      .prop("allCarts")
      .find((cart) => cart.shopSlug === shopSlug)
      .prop("items")
  );
  const [carts, setCarts] = useAtom(cartsAtom);
  const [items, setItems] = useAtom(useMemo(() => itemsAtom, [shopSlug]));

  if (!shopSlug || typeof shopSlug !== "string") return undefined;

  let cart = carts.allCarts.find((c) => c.shopSlug === shopSlug)!;
  if (!cart) {
    cart = {
      shopSlug,
      items: [],
    };
    setCarts({ allCarts: [...carts.allCarts, cart] });
  }

  const addItem = (item: CartItem) => setItems([...(items ?? []), item]);

  const removeItem = (item: CartItem) => {
    const index = items?.findIndex(
      (i) =>
        i.itemId === item.itemId &&
        i.size === item.size &&
        i.variant === item.variant
    );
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
