import { useCart } from "@/client/hooks/useCart";
import { api } from "@/utils/api";
import { CartItem } from "@/utils/cart/types";
import { PayPalButtons } from "@paypal/react-paypal-js";
import { Separator } from "../shadcn/Separator";

const priceFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const Payment = () => {
  const { mutateAsync: paypal_createOrder } =
    api.shop.paypal_createOrder.useMutation();
  const { mutateAsync: paypal_onApprove } =
    api.shop.paypal_onApprove.useMutation();

  const cart = useCart();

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
          createOrder={(data, actions) =>
            paypal_createOrder({
              cart: {
                items:
                  cart?.items) ?? [],
              },
            })
          }
          onApprove={(data, actions) =>
            paypal_onApprove({ orderID: data.orderID })
          }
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
