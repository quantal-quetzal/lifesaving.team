import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { type NextPage } from "next";

const Home: NextPage = () => {
  return (
    <Layout title="Courses">
      <StandardContentLayout title="Courses"></StandardContentLayout>
    </Layout>
  );
};

export default Home;
