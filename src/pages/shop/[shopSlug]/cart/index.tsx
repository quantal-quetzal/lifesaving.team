import { CartList } from "@/client/components/shop/CartList";
import { Payment } from "@/client/components/shop/PaymentInvoice";
import { Section } from "@/client/components/shop/Section";
import { ShopLayout } from "@/client/components/shop/ShopLayout";
import { useCart } from "@/client/hooks/useCart";
import { env } from "@/env.mjs";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { NextPage } from "next";

const Page: NextPage = () => {
  const cart = useCart();

  return (
    <ShopLayout title="Warenkorb">
      <Section>
        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 md:col-span-7">
            <CartList />
          </div>
          <div className="col-span-12 md:col-span-5">
            <PayPalScriptProvider
              options={{
                currency: "EUR",
                clientId: env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
              }}
            >
              {!!cart?.items?.length && <Payment />}
            </PayPalScriptProvider>
          </div>
        </div>
      </Section>
    </ShopLayout>
  );
};

export default Page;
