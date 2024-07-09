import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { NiceNewItemDialog } from "@/client/components/shopSettings/NewItemDialog";
import StockTable from "@/client/components/shopSettings/StockTable";
import { IconButton } from "@/client/components/ui/Button";
import { useAppTranslations } from "@/i18n/app.translations";
import NiceModal from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { z } from "zod";

const Home: NextPage = () => {
  const router = useRouter();
  const shopId = z.string().nullish().parse(router.query.shopId);

  const t = useAppTranslations();

  return (
    <Layout title={t.ShopPage.ItemsTitle}>
      <StandardContentLayout
        title={t.ShopPage.ItemsTitle}
        actions={[
          !!shopId ? (
            <IconButton
              key="item_create"
              icon={Plus}
              title="Add"
              onClick={() => NiceModal.show(NiceNewItemDialog, { shopId })}
            >
              Add
            </IconButton>
          ) : null,
        ].flatMap((e) => (e ? [e] : []))}
      >
        <div className="flex flex-col gap-5">
          {!!shopId && <StockTable shopId={shopId} />}
        </div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
