import { HostedMeetsList } from "@/client/components/hostedMeet/HostedMeetsList";
import { StandardContentLayout } from "../../../../client/components/Layout";
import { NewHostedMeetButton } from "./NewHostedMeetButton";

const Page = () => {
  return (
    <StandardContentLayout
      title="Veranstaltungen"
      actions={[<NewHostedMeetButton key="new" />]}
    >
      <HostedMeetsList />
    </StandardContentLayout>
  );
};

export default Page;
