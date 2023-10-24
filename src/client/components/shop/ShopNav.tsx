import { Button } from "@/client/components/shadcn/Button";
import { useCart } from "@/client/hooks/useCart";
import { useShopSlug } from "@/client/hooks/useShopSlug";
import { api } from "@/utils/api";
import { Book, BoxIcon, ShoppingCart } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useShopPathname } from "../../hooks/useShopPathname";

export const ShopNav = () => {
  const pathname = useShopPathname();
  const shopSlug = useShopSlug();
  const cart = useCart();

  const { data: bulkSale } = api.shop.getBulkSale.useQuery(
    { shopSlug },
    { staleTime: Infinity }
  );

  const { data: shop } = api.shop.getShopBySlug.useQuery(
    { shopSlug },
    { staleTime: Infinity }
  );

  return (
    <div className="flex flex-col">
      <div className="flex-1 flex md:hidden items-center justify-center">
        <h2 className="text-2xl font-semibold px-1 py-5">{shop?.name}</h2>
      </div>
      <div className="flex flex-1 w-full justify-between items-center py-5">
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
        <div className="flex-1 hidden md:flex items-center justify-center">
          <h2 className="text-2xl font-semibold px-1 py-5">{shop?.name}</h2>
        </div>
        <Link href={`${pathname}/cart`}>
          <Button className="flex gap-2" variant={"outline"}>
            <ShoppingCart />
            <span>
              {cart?.items?.length ? cart.items.length : "keine"} Artikel
            </span>
          </Button>
        </Link>
      </div>
      {!!bulkSale && (
        <div className="flex flex-col items-center justify-center rounded-lg bg-neutral-300/80 p-3">
          <span className="text-neutral-500 text-sm">
            Aktuelle Sammelbestellung
          </span>
          <div className="flex gap-2 items-center">
            <BoxIcon className="w-4" />
            <span className="text-lg">{bulkSale.name}</span>
          </div>
          <div className="text-neutral-500 text-sm">
            <BulkSaleCountdown bulkSaleEnd={bulkSale.end} />
          </div>
        </div>
      )}
    </div>
  );
};

interface BulkSaleCountdownProps {
  bulkSaleEnd: Date;
}

function formatTime(time: number): string {
  const days = Math.floor(time / (3600 * 24));
  const hours = Math.floor((time % (3600 * 24)) / 3600);
  const minutes = Math.floor((time % 3600) / 60);

  return `${days} Tage, ${hours} Stunden, ${minutes} Minuten`;
}

const BulkSaleCountdown: React.FC<BulkSaleCountdownProps> = ({
  bulkSaleEnd,
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(
    Math.floor((bulkSaleEnd.getTime() - new Date().getTime()) / 1000)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prevTime - 1;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {timeLeft > 0 ? (
        <span>Noch: {formatTime(timeLeft)}</span>
      ) : (
        <span>Bestellzeitraum ist beendet!</span>
      )}
    </div>
  );
};

export default BulkSaleCountdown;
