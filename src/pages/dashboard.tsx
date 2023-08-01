import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { type NextPage } from "next";

const Home: NextPage = () => {
  return (
    <Layout title="Dashboard">
      <StandardContentLayout title="Dashboard">
        {/* <ActionTitleBar title="Your list of Athletes">
          <NewAthleteDialog>
            <IconButton icon={Plus}>Add Athlete</IconButton>
          </NewAthleteDialog>
        </ActionTitleBar>
        <AthletesList /> */}
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
