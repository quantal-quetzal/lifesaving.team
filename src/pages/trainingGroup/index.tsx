import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { IconButton } from "@/client/components/shadcn/Button";
import { NewTrainingGroupDialog } from "@/client/components/trainingGroups/NewTrainingGroupDialog";
import { TrainingGroupsList } from "@/client/components/trainingGroups/TrainingGroupsList";
import { Plus } from "lucide-react";
import { type NextPage } from "next";

const Home: NextPage = () => {
  return (
    <Layout title="Trainingsgruppen">
      <StandardContentLayout
        title="Trainingsgruppen"
        actions={[
          <NewTrainingGroupDialog>
            <IconButton icon={Plus} title="Neu">
              Neu
            </IconButton>
          </NewTrainingGroupDialog>,
        ]}
      >
        <TrainingGroupsList />
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
