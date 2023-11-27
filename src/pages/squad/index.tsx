import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { CompetitionSquadsList } from "@/client/components/squads/CompetitionSquadsList";
import { NiceNewCompetitionSquadDialog } from "@/client/components/squads/NewCompetitionSquadDialog";
import { IconButton } from "@/client/components/ui/Button";
import NiceModal from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { type NextPage } from "next";

const Page: NextPage = () => {
  return (
    <Layout title="Kaderlisten">
      <StandardContentLayout
        title="Kaderlisten"
        actions={[
          <IconButton
            key="createSquadAction"
            icon={Plus}
            title="Neu"
            onClick={() => {
              NiceModal.show(NiceNewCompetitionSquadDialog);
            }}
          >
            Neu
          </IconButton>,
        ]}
      >
        <CompetitionSquadsList />
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
