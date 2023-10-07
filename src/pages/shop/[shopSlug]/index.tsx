import { Item } from "@/client/components/shop/Item";
import { Section } from "@/client/components/shop/Section";
import { ShopLayout } from "@/client/components/shop/ShopLayout";
import { useShopSlug } from "@/client/hooks/useShopSlug";
import { api } from "@/utils/api";
import { NextPage } from "next";

const Page: NextPage = () => {
  const shopSlug = useShopSlug();
  const { data: items, isLoading } = api.shop.getAvailableItems.useQuery({
    shopSlug,
  });

  return (
    <ShopLayout title="Artikelliste">
      <Section>
        <div className="grid md:grid-cols-3 gap-8">
          {!isLoading && !items?.length && (
            <span className="text-muted-foreground">
              Aktuell werden keine Artikel angeboten.
            </span>
          )}
          {isLoading &&
            !items &&
            [...Array(3).keys()].map((item, index) => {
              return (
                <Item key={`item_skeleton_${index}`} id={0} loading={true} />
              );
            })}
          {items?.map((item) => {
            return <Item key={`item_${item.id}`} id={item.id} />;
          })}
        </div>
      </Section>
    </ShopLayout>
  );
};

export default Page;
