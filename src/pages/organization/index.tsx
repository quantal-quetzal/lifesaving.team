import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { DisciplineList } from "@/client/components/disciplines/DisciplineList";
import { NewDisciplineModal } from "@/client/components/disciplines/NewDisciplineModal";
import { ActionTitleBar } from "@/client/components/general/ActionTitleBar";
import { DLRG_Gliederung } from "@/client/components/organization/DLRG_Gliederung";
import { OrganizationInviteLinks } from "@/client/components/organization/OrganizationInviteLinks";
import { OrganizationMembersList } from "@/client/components/organization/OrganizationMembersList";
import { IconButton } from "@/client/components/shadcn/Button";
import { useRole } from "@/client/hooks/useRole";
import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { type NextPage } from "next";
import { useSession } from "next-auth/react";

const Home: NextPage = () => {
  const { data: session } = useSession();
  const role = useRole();

  const utils = api.useContext();
  const { mutateAsync: createInvitation } =
    api.organization.createInvitation.useMutation({
      onSettled: () => utils.organization.getInvitations.invalidate(),
    });

  return (
    <Layout title="Organization">
      <StandardContentLayout title="Organization">
        <div className="grid grid-cols-2 gap-5">
          <DLRG_Gliederung
            organizationId={session?.user.membership?.organizationId}
          />
          <OrganizationMembersList
            organizationId={session?.user.membership?.organizationId}
          />
        </div>
        {role.isAdmin &&
          session?.user.membership?.organization.isPersonal === false && (
            <>
              <ActionTitleBar title="Invitation links">
                <IconButton
                  icon={Plus}
                  onClick={async () => {
                    const expiresAt = new Date();
                    expiresAt.setDate(expiresAt.getDate() + 7);
                    await createInvitation({ expiresAt });
                  }}
                  title="Create"
                >
                  Create
                </IconButton>
              </ActionTitleBar>
              <OrganizationInviteLinks />
            </>
          )}
        <ActionTitleBar title={"Disciplines"}>
          <IconButton
            icon={Plus}
            title="Create"
            onClick={() => NiceModal.show(NewDisciplineModal)}
          >
            Create
          </IconButton>
        </ActionTitleBar>
        <DisciplineList />
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
