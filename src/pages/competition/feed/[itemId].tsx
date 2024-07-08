import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { FeedDetails } from "@/client/components/feed/FeedDetails";
import { ActionTitleBar } from "@/client/components/general/ActionTitleBar";
import { api } from "@/utils/api";
import { bigIntStringSchema } from "@/utils/queryParams";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Home: NextPage = () => {
  const router = useRouter();
  const itemId = bigIntStringSchema.parse(router.query.itemId);

  const { data: competition } =
    api.competition.competitionFeedItemById.useQuery(
      { id: itemId! },
      { enabled: !!itemId },
    );

  return (
    <Layout title={competition?.title ?? "Competition"}>
      <StandardContentLayout title="Competition">
        <ActionTitleBar title={competition?.title}></ActionTitleBar>
        <FeedDetails itemId={itemId} />
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
