import Layout, { StandardContentLayout } from "@/client/components/Layout";
import StockTable from "@/client/components/shopSettings/StockTable";
import { useAppTranslations } from "@/i18n/app.translations";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Home: NextPage = () => {
  const router = useRouter();
  const shopId = Number(router.query.shopId);

  const t = useAppTranslations();

  return (
    <Layout title={t.ShopPage.ItemsTitle}>
      <StandardContentLayout title={t.ShopPage.ItemsTitle}>
        <div className="flex flex-col gap-5">
          <StockTable shopId={shopId} />
        </div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
