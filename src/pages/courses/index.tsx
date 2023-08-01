import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { type NextPage } from "next";

const Home: NextPage = () => {
  return (
    <Layout>
      <StandardContentLayout title="Courses"></StandardContentLayout>
    </Layout>
  );
};

export default Home;
