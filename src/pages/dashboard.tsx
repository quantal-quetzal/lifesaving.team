import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { GetServerSideProps, type NextPage } from "next";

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

export const getServerSideProps: GetServerSideProps = async (context) => {
  return {
    redirect: {
      destination: "/athlete",
      permanent: false, // if you want to make the redirect permanent (HTTP 301), change this to true
    },
  };
};

export default Home;
