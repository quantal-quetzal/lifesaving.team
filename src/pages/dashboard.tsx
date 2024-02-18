import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { UnassignedDocumentsList } from "@/client/components/dashboard/UnassignedDocumentsList";
import { useRole } from "@/client/hooks/useRole";
import { type NextPage } from "next";

const Home: NextPage = () => {
  const { isAdmin } = useRole();

  return (
    <Layout title="Dashboard">
      <StandardContentLayout title="Dashboard">
        {/* <ActionTitleBar title="Your list of Athletes">
          <NewAthleteDialog>
            <IconButton icon={Plus}>Add Athlete</IconButton>
          </NewAthleteDialog>
        </ActionTitleBar>
        <AthletesList /> */}

        {isAdmin && <UnassignedDocumentsList />}
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
