import { useCart } from "@/client/hooks/useCart";
import { useShopPathname } from "@/client/hooks/useShopPathname";
import { api } from "@/utils/api";
import { CartItem } from "@/utils/cart/types";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../shadcn/AlertDialog";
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
  const pathname = useShopPathname();

  return (
    <div className="flex flex-col gap-5">
      {!cart?.items?.length && (
        <span className="text-muted-foreground">
          Noch keine Artikel im Warenkorb. Such dir etwas{" "}
          <Link className="underline" href={pathname}>
            im Katalog
          </Link>{" "}
          aus.
        </span>
      )}
      {cart?.items?.map((item, index) => {
        return <CartListItem key={`cartListItem_${index}`} cartItem={item} />;
      })}
    </div>
  );
};

export const CartListItem = ({ cartItem }: { cartItem: CartItem }) => {
  const cart = useCart();
  const pathname = useShopPathname();

  const { data: item, isLoading: itemIsLoading } =
    api.shop.getItemById.useQuery({ itemId: cartItem.itemId });

  const queryParams = new URLSearchParams({
    variantId: cartItem.originalSelection.variant.id + "",
    sizeId: cartItem.originalSelection.size.id + "",
  }).toString();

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
          <a
            className="underline"
            href={`${pathname}/item/${cartItem.itemId}?${queryParams}`}
          >
            <h3 className="font-semibold">{item?.name}</h3>
          </a>
          <p>{priceFormatter.format(cartItem?.originalSelection.price)}</p>
          <div className="flex flex-row gap-5 pt-5">
            <div>
              <Label className="text-muted-foreground">Variante</Label>
              <Select disabled>
                <SelectTrigger>
                  {cartItem.originalSelection.variant.label}
                </SelectTrigger>
              </Select>
            </div>
            <div>
              <Label className="text-muted-foreground">Größe</Label>
              <Select disabled>
                <SelectTrigger>
                  {cartItem.originalSelection.size.label}
                </SelectTrigger>
              </Select>
            </div>
          </div>
        </div>
        <div className="col-span-8 flex flex-col p-3 px-5 gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size={"sm"}
                variant={"outline"}
                title="Artikel aus Warenkorb entfernen"
                className="flex flex-row gap-1"
              >
                <Trash2 className="w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Artikel entfernen?</AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogDescription>
                Du kannst den Artikel später jederzeit wieder hinzufügen.
              </AlertDialogDescription>
              <AlertDialogFooter className="gap-y-2">
                <AlertDialogAction
                  onClick={() => {
                    cart?.removeItem(cartItem.uid);
                  }}
                >
                  Ja, entfernen
                </AlertDialogAction>
                <AlertDialogCancel>Nein, doch nicht</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
};
