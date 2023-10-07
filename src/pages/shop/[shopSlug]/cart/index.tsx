import { CartList } from "@/client/components/shop/CartList";
import { Payment } from "@/client/components/shop/Payment";
import { Section } from "@/client/components/shop/Section";
import { ShopLayout } from "@/client/components/shop/ShopLayout";
import { useCart } from "@/client/hooks/useCart";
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
          {!!cart?.items?.length && (
            <div className="col-span-12 md:col-span-5">
              <Payment />
            </div>
          )}
        </div>
      </Section>
    </ShopLayout>
  );
};

export default Page;
