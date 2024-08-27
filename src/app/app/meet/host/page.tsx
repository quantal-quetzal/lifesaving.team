import { HostedMeetsList } from "@/client/components/hostedMeet/HostedMeetsList";
import { DynamicMetadata } from "@/utils/metadata";
import { StandardContentLayout } from "../../../../client/components/Layout";
import { NewHostedMeetButton } from "../../../../client/components/hostedMeet/NewHostedMeetButton";

const title = "Veranstaltungen";

export const generateMetadata: DynamicMetadata = async (_, parentMetadata) => {
  return {
    title: `${(await parentMetadata).title?.absolute} - ${title}`,
  };
};

const Page = () => {
  return (
    <StandardContentLayout
      title={`${title}`}
      actions={[<NewHostedMeetButton key="new" />]}
    >
      <HostedMeetsList />
    </StandardContentLayout>
  );
};

export default Page;
