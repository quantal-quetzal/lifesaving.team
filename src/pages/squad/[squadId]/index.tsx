import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { SquadAthletesList } from "@/client/components/squads/SquadAthletesList";
import { NiceSquadMembersDialog } from "@/client/components/squads/SquadMembersDialog";
import { IconButton } from "@/client/components/ui/Button";
import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { Pen } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { z } from "zod";

const Page: NextPage = () => {
  const router = useRouter();
  const squadId = z.string().nullish().parse(router.query.squadId);
  const { data: squad } = api.competition.getCompetitionSquadById.useQuery(
    { id: squadId! },
    { enabled: !!squadId },
  );

  return (
    <Layout title={`${[squad?.name, squad?.year + ""].join(" ") ?? "Kader"}`}>
      <StandardContentLayout
        title={`${[squad?.name, squad?.year + ""].join(" ") ?? "Kader"}`}
        actions={[
          !!squadId ? (
            <IconButton
              key="update_squad_members"
              icon={Pen}
              title="Mitglieder"
              onClick={() =>
                NiceModal.show(NiceSquadMembersDialog, { squadId })
              }
            >
              Mitglieder
            </IconButton>
          ) : null,
        ].flatMap((e) => (e ? [e] : []))}
      >
        {!!squadId && <SquadAthletesList squadId={squadId} />}
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
