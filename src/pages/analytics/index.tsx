import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { Diagrams } from "@/client/components/analytics/Diagrams";
import { useAppTranslations } from "@/i18n/app.translations";
import { type NextPage } from "next";

const Page: NextPage = () => {
  const t = useAppTranslations();

  return (
    <Layout title={t.AnalyticsPage.Title}>
      <StandardContentLayout title={t.AnalyticsPage.Title}>
        <Diagrams />
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
