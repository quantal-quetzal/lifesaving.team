import { cn } from "@/client/utils";
import { api } from "@/utils/api";
import { useEffect, useState } from "react";
import { useShopPathname } from "../../../client/hooks/useShopPathname";
import { Skeleton } from "../shadcn/Skeleton";

const priceFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const Item = ({ id, loading }: { id: number; loading?: boolean }) => {
  const pathname = useShopPathname();

  const { data: item, isLoading: itemIsLoading } =
    api.shop.getItemById.useQuery({ itemId: id });

  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    setIsLoading((itemIsLoading && !item) || !!loading);
  }, [itemIsLoading, item, loading]);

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
    <a
      href={isLoading ? "#" : `${pathname}/item/${id}`}
      className={cn(isLoading && "pointer-events-none")}
    >
      <div className="rounded-md border hover:ring-4 ring-muted transition-all overflow-hidden aspect-square">
        <div className="h-3/5 overflow-hidden object-fill">
          {isLoading ? (
            <Skeleton className="w-full h-full" />
          ) : item?.images.length ? (
            <img
              className=""
              src={item.images[0]?.src}
              alt={item.images[0]?.alt ?? undefined}
            />
          ) : (
            <div className="w-full h-full bg-slate-50 flex items-center justify-center text-muted-foreground">
              Kein Bild verfügbar.
            </div>
          )}
        </div>
        <div className="flex flex-col h-2/5 p-3 px-5 gap-2">
          {isLoading ? (
            <Skeleton className="w-[110px] h-8" />
          ) : (
            <h3 className="font-semibold">{item?.name}</h3>
          )}
          {isLoading ? (
            <div className="flex flex-col gap-1">
              <Skeleton className="w-full h-4" />
              <Skeleton className="w-full h-4" />
            </div>
          ) : (
            <p className="font-inter text-muted-foreground text-sm line-clamp-2">
              {item?.description}
            </p>
          )}
          {isLoading ? (
            <Skeleton className="w-[70px] h-8" />
          ) : (
            <p>
              {differentPrices ? "ab " : ""}
              {price ? priceFormatter.format(price) : "-,-- €"}
            </p>
          )}
        </div>
      </div>
    </a>
  );
};
