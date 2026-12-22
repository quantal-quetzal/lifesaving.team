import Layout from "@/client/components/Layout";
import { GroupMembersDialog } from "@/client/components/trainingGroups/GroupMembersDialog";
import { GroupMembersList } from "@/client/components/trainingGroups/GroupMembersList";
import { TrainingGroupDetailsForm } from "@/client/components/trainingGroups/TrainingGroupDetailsForm";
import { IconButton } from "@/client/components/ui/Button";
import { Pen } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import { useState } from "react";

const GroupPlanning = dynamic(() => import("@/client/coach/CoachPage"), {
  ssr: false,
  loading: () => <p>Trainingsplanung wird geladen …</p>,
});

export default function TrainingGroupPage() {
  const { query } = useRouter();
  const { data: session } = useSession();
  const organizationId = session?.user.membership?.organizationId;
  const [detailsOpen, setDetailsOpen] = useState(false);
  const groupId = typeof query.trainingGroupId === "string" ? query.trainingGroupId : undefined;
  return <Layout title="Trainingsplanung" printContentOnly>{groupId && <>
    <details className="planning-group-details" onToggle={(event) => setDetailsOpen(event.currentTarget.open)}>
      <summary>Trainingsgruppe verwalten</summary>
      {detailsOpen && organizationId && <div key={`${organizationId}:${groupId}`}>
      <TrainingGroupDetailsForm trainingGroupId={groupId} organizationId={organizationId} />
      <h2>Mitglieder</h2>
      <GroupMembersDialog trainingGroupId={groupId} organizationId={organizationId}><IconButton icon={Pen} title="Mitglieder bearbeiten">Mitglieder bearbeiten</IconButton></GroupMembersDialog>
      <GroupMembersList trainingGroupId={groupId} organizationId={organizationId} />
      </div>}
    </details>
    <GroupPlanning groupId={groupId} />
  </>}</Layout>;
}
