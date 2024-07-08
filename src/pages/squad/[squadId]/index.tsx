import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { SquadAthletesList } from "@/client/components/squads/SquadAthletesList";
import { NiceSquadMembersDialog } from "@/client/components/squads/SquadMembersDialog";
import { IconButton } from "@/client/components/ui/Button";
import { api } from "@/utils/api";
import { bigIntStringSchema } from "@/utils/queryParams";
import NiceModal from "@ebay/nice-modal-react";
import { Pen } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Page: NextPage = () => {
  const router = useRouter();
  const squadId = bigIntStringSchema.parse(router.query.squadId);
  const { data: squad } = api.competition.getCompetitionSquadById.useQuery({
    id: squadId,
  });

  return (
    <Layout title={`${[squad?.name, squad?.year + ""].join(" ") ?? "Kader"}`}>
      <StandardContentLayout
        title={`${[squad?.name, squad?.year + ""].join(" ") ?? "Kader"}`}
        actions={[
          <IconButton
            key="update_squad_members"
            icon={Pen}
            title="Mitglieder"
            onClick={() => NiceModal.show(NiceSquadMembersDialog, { squadId })}
          >
            Mitglieder
          </IconButton>,
        ]}
      >
        <SquadAthletesList squadId={squadId} />
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
