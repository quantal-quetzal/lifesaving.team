import Layout, { StandardContentLayout } from "@/client/components/Layout";
import BulkSalesTable from "@/client/components/shopSettings/BulkSalesTable";
import { useAppTranslations } from "@/i18n/app.translations";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { z } from "zod";

const Home: NextPage = () => {
  const router = useRouter();
  const shopId = z.string().nullish().parse(router.query.shopId);

  const t = useAppTranslations();

  return (
    <Layout title={t.ShopPage.BulkSalesTitle}>
      <StandardContentLayout title={t.ShopPage.BulkSalesTitle}>
        <div className="flex flex-col gap-5">
          {!!shopId && <BulkSalesTable shopId={shopId} />}
        </div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
