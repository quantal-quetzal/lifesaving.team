import Layout, { StandardContentLayout } from "@/client/components/Layout";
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
        <div className="flex flex-col gap-5">Items</div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
