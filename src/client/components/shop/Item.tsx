import { cn } from "@/client/utils";
import { priceFormatter } from "@/utils/price";
import { BoxIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useShopPathname } from "../../../client/hooks/useShopPathname";
import { Skeleton } from "../shadcn/Skeleton";

export const Item = ({
  item,
  loading,
  bulkSaleName,
}: {
  item?: {
    id: number;
    name: string;
    description: string;
    combinations: Array<{
      price: number;
    }>;
    images: Array<{
      src: string;
      alt?: string | null;
    }>;
  };
  loading?: boolean;
  bulkSaleName?: string | null;
}) => {
  const pathname = useShopPathname();

  const [price, setPrice] = useState<null | number>(null);
  const [differentPrices, setDifferentPrices] = useState(false);
  useEffect(() => {
    if (item) {
      const lowestPrice = item.combinations
        .map((c) => c.price)
        .reduce((prev, curr) => {
          if (curr === null) return prev;
          if (prev === null && curr !== null) return curr;
          return prev < curr ? prev : curr;
        });
      setPrice(lowestPrice);
      setDifferentPrices(
        item.combinations.some((c) => c.price !== lowestPrice)
      );
    } else {
      setPrice(null);
      setDifferentPrices(false);
    }
  }, [item]);

  return (
    <Link
      href={loading || !item ? "#" : `${pathname}/item/${item.id}`}
      className={cn(loading && "pointer-events-none")}
    >
      <div className="relative rounded-md border hover:ring-4 ring-muted transition-all overflow-hidden aspect-square">
        {bulkSaleName && (
          <div className="flex flex-1 gap-2 absolute top-0 left-0 bg-neutral-300/80 px-2 py-1 z-10 rounded">
            <BoxIcon className="w-4" />
            <span>{bulkSaleName}</span>
          </div>
        )}
        <div className="h-3/5 overflow-hidden object-fill">
          {loading ? (
            <Skeleton className="w-full h-full" />
          ) : item?.images.length ? (
            <img
              className=""
              src={item.images[0]?.src}
              alt={item.images[0]?.alt ?? undefined}
            />
          ) : (
            <div className="w-full h-full bg-neutral-50 flex items-center justify-center text-muted-foreground">
              Kein Bild verfügbar.
            </div>
          )}
        </div>
        <div className="flex flex-col h-2/5 p-3 px-5 gap-2">
          {loading ? (
            <Skeleton className="w-[110px] h-8" />
          ) : (
            <h3 className="font-semibold">{item?.name}</h3>
          )}
          {loading ? (
            <div className="flex flex-col gap-1">
              <Skeleton className="w-full h-4" />
              <Skeleton className="w-full h-4" />
            </div>
          ) : (
            <p className="font-inter text-muted-foreground text-sm line-clamp-2">
              {item?.description}
            </p>
          )}
          {loading ? (
            <Skeleton className="w-[70px] h-8" />
          ) : (
            <p>
              {differentPrices ? "ab " : ""}
              {price ? priceFormatter.format(price) : "-,-- €"}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};
