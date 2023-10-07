import { CartItem, useCart } from "@/client/hooks/useCart";
import { api } from "@/utils/api";
import { Trash2 } from "lucide-react";
import { Button } from "../shadcn/Button";
import { Label } from "../shadcn/Label";
import { Select, SelectTrigger } from "../shadcn/Select";
import { Skeleton } from "../shadcn/Skeleton";

const priceFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const CartList = () => {
  const cart = useCart();

  return (
    <div className="flex flex-col gap-5">
      {!cart?.items?.length && (
        <span className="text-muted-foreground">
          Noch keine Artikel im Warenkorb
        </span>
      )}
      {cart?.items?.map((item) => {
        return <CartListItem cartItem={item} />;
      })}
    </div>
  );
};

export const CartListItem = ({ cartItem }: { cartItem: CartItem }) => {
  const cart = useCart();

  const { data: item, isLoading: itemIsLoading } =
    api.shop.getItemById.useQuery({ itemId: cartItem.itemId });

  return (
    <div className="rounded-md border w-full grid grid-cols-12">
      <div className="col-span-12 md:col-span-4">
        {itemIsLoading ? (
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
      <div className="col-span-12 md:col-span-8 w-full flex flex-row">
        <div className="flex flex-col p-3 px-5 gap-2 flex-1 h-full">
          <h3 className="font-semibold">{item?.name}</h3>
          <p>{priceFormatter.format(cartItem?.price)}</p>
          <div className="flex flex-row gap-5 pt-5">
            <div>
              <Label className="text-muted-foreground">Variante</Label>
              <Select disabled>
                <SelectTrigger>{cartItem.variant.label}</SelectTrigger>
              </Select>
            </div>
            <div>
              <Label className="text-muted-foreground">Größe</Label>
              <Select disabled>
                <SelectTrigger>{cartItem.size.label}</SelectTrigger>
              </Select>
            </div>
          </div>
        </div>
        <div className="col-span-8 flex flex-col p-3 px-5 gap-2">
          <Button
            onClick={() => {
              cart?.removeItem(cartItem.id);
            }}
            size={"sm"}
            variant={"outline"}
            title="Artikel aus Warenkorb löschen"
            className="flex flex-row gap-1"
          >
            <Trash2 className="w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
