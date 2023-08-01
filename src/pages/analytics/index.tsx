import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { DiagramContainer } from "@/client/components/analytics/DiagramContainer";
import { DisciplineOverAge } from "@/client/components/analytics/DisciplineOverAge";
import { DisciplineOverTime } from "@/client/components/analytics/DisciplineOverTime";
import { useAppTranslations } from "@/i18n/app.translations";
import { type NextPage } from "next";

const Page: NextPage = () => {
  const t = useAppTranslations();

  return (
    <Layout title={t.AnalyticsPage.Title}>
      <StandardContentLayout title={t.AnalyticsPage.Title}>
        <div className="grid md:grid-cols-2 gap-5">
          <DiagramContainer title="25m Freistil (über Zeit)">
            <DisciplineOverTime athleteIds={[1, 2, 9]} disciplineId={2} />
          </DiagramContainer>
          <DiagramContainer title="25m Freistil (über Alter)">
            <DisciplineOverAge athleteIds={[1, 2, 9]} disciplineId={2} />
          </DiagramContainer>
        </div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
