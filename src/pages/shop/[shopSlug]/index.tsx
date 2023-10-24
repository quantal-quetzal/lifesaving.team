import { Item } from "@/client/components/shop/Item";
import { Section } from "@/client/components/shop/Section";
import { ShopLayout } from "@/client/components/shop/ShopLayout";
import { useShopSlug } from "@/client/hooks/useShopSlug";
import { api } from "@/utils/api";
import { NextPage } from "next";

const Page: NextPage = () => {
  const shopSlug = useShopSlug();
  const { data: items, isLoading } = api.shop.getAvailableItems.useQuery(
    { shopSlug },
    { staleTime: 10 * 60 * 1000 } // 10 minutes
  );

  return (
    <ShopLayout title="Katalog">
      <Section>
        <div className="grid md:grid-cols-3 gap-8">
          {items && items.length > 0 ? (
            items.map((item) => (
              <Item
                key={`item_${item.id}`}
                bulkSaleName={item.bulkSales[0]?.bulkSale.name ?? ""}
                item={item}
              />
            ))
          ) : isLoading ? (
            [...Array(3).keys()].map((_, index) => (
              <Item key={`item_skeleton_${index}`} loading={true} />
            ))
          ) : (
            <span className="text-muted-foreground">
              Aktuell werden keine Artikel angeboten.
            </span>
          )}
        </div>
      </Section>
    </ShopLayout>
  );
};

export default Page;
