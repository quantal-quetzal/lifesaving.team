import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { FeedList } from "@/client/components/feed/FeedList";
import { type NextPage } from "next";

const Home: NextPage = () => {
  return (
    <Layout>
      <StandardContentLayout title="Competitions">
        <FeedList />
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
