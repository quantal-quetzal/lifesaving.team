import { useCart } from "@/client/hooks/useCart";
import { useShopPathname } from "@/client/hooks/useShopPathname";
import { api } from "@/utils/api";
import {
  COMBINATION_CURRENTLY_UNAVAILABLE,
  COMBINATION_NOT_FOUND,
  COMBINATION_OUT_OF_STOCK,
  PRICE_CHANGED,
  SIZE_CHANGED,
  VARIANT_CHANGED,
} from "@/utils/cart/shopErrors";
import { CartItem } from "@/utils/cart/types";
import { priceFormatter } from "@/utils/price";
import { PayPalButtons } from "@paypal/react-paypal-js";
import { TRPCError } from "@trpc/server";
import { useRouter } from "next/router";
import { Separator } from "../shadcn/Separator";
import { useToast } from "../shadcn/useToast";

export const Payment = () => {
  const { mutateAsync: paypal_createOrder } =
    api.shop.paypal_createOrder.useMutation();
  const { mutateAsync: paypal_onApprove } =
    api.shop.paypal_onApprove.useMutation();

  const shopPathname = useShopPathname();
  const router = useRouter();
  const cart = useCart();
  const toaster = useToast();

  return (
    <div className="flex flex-col w-full bg-neutral-100 rounded-md p-5">
      <h2 className="text-lg font-semibold py-2">
        Zusammenfassung & Kaufabschluss
      </h2>
      <span className="text-sm text-muted-foreground py-2">
        Bitte prüfe die Bestellung noch einmal.
      </span>
      <div>
        <ul className="flex flex-col w-full text-sm">
          {cart?.items?.map((item) => {
            return (
              <ZusammenfassungListItem
                cartItem={item}
                price={item.originalSelection.price}
              />
            );
          })}
          <Separator className="my-2 bg-black" />
          <li className="flex flex-row w-full justify-between font-bold">
            <span>Summe</span>
            <span>
              {priceFormatter.format(
                cart?.items?.reduce(
                  (prev, curr) => prev + curr.originalSelection.price,
                  0
                ) ?? 0
              )}
            </span>
          </li>
        </ul>
      </div>
      <div className="h-6" />
      <span className="text-sm text-muted-foreground py-2">
        Und bezahle hiermit
      </span>
      <div className="border p-5 flex flex-col">
        <PayPalButtons
          style={{
            color: "white",
          }}
          createOrder={async (data, actions) => {
            if (!cart) {
              throw new Error("No shop selected");
            }
            try {
              console.log({ itemsInCart: JSON.stringify(cart.items) });
              return await paypal_createOrder({
                shopSlug: cart.shopSlug,
                cart: { items: cart.items ?? [] },
              });
            } catch (e) {
              let errorMessage;
              switch ((e as TRPCError).message) {
                case COMBINATION_OUT_OF_STOCK:
                  errorMessage =
                    "Leider ist die ausgewählte Kombination nicht vorrätig.";
                  break;
                case COMBINATION_NOT_FOUND:
                  errorMessage =
                    "Die ausgewählte Kombination wurde nicht gefunden.";
                  break;
                case COMBINATION_CURRENTLY_UNAVAILABLE:
                  errorMessage =
                    "Die ausgewählte Kombination ist derzeit nicht verfügbar.";
                  break;
                case PRICE_CHANGED:
                  errorMessage =
                    "Der Preis des Artikels hat sich geändert. Bitte überprüfen Sie Ihren Warenkorb.";
                  break;
                case VARIANT_CHANGED:
                  errorMessage =
                    "Die Variante des Artikels hat sich geändert. Bitte überprüfen Sie Ihren Warenkorb.";
                  break;
                case SIZE_CHANGED:
                  errorMessage =
                    "Die Größe des Artikels hat sich geändert. Bitte überprüfen Sie Ihren Warenkorb.";
                  break;
                default:
                  errorMessage =
                    "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.";
              }
              toaster.toast({
                title: "❌ Es ist ein Fehler aufgetreten.",
                description: errorMessage,
              });
              return Promise.reject(new Error(errorMessage));
            }
          }}
          onApprove={async (data, actions) => {
            const successfulCapture = await paypal_onApprove({
              orderID: data.orderID,
            });
            if (successfulCapture) {
              cart?.clear();
              router.push(`${shopPathname}/successful-payment`);
            }
          }}
        />
      </div>
    </div>
  );
};

const ZusammenfassungListItem = ({
  cartItem,
  price,
}: {
  cartItem: CartItem;
  price: number;
}) => {
  return (
    <li className="flex flex-row w-full justify-between">
      <span>{`${cartItem.originalSelection.name}, Gr. ${cartItem.originalSelection.size.label}, ${cartItem.originalSelection.variant.label}`}</span>
      <span className="font-bold">{priceFormatter.format(price)}</span>
    </li>
  );
};
