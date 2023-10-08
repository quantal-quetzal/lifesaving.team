import { Button } from "@/client/components/shadcn/Button";
import { useCart } from "@/client/hooks/useCart";
import { Book, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useShopPathname } from "../../hooks/useShopPathname";

export const ShopNav = () => {
  const pathname = useShopPathname();
  const cart = useCart();

  return (
    <div className="flex w-full justify-between items-center py-5">
      <nav>
        <ul className="flex flex-row gap-2">
          <Link href={`${pathname}/`}>
            <li>
              <Button className="flex gap-2" variant={"outline"}>
                <span>Katalog</span>
                <Book />
              </Button>
            </li>
          </Link>
        </ul>
      </nav>
      <Link href={`${pathname}/cart`}>
        <Button className="flex gap-2" variant={"outline"}>
          <ShoppingCart />
          <span>
            {cart?.items?.length ? cart.items.length : "keine"} Artikel
          </span>
        </Button>
      </Link>
    </div>
  );
};
