import { FeedList } from "@/client/components/feed/FeedList";
import { ActionTitleBar } from "@/client/components/general/ActionTitleBar";
import { AtomTabs } from "@/client/components/general/AtomTabs";
import { HostedMeetsList } from "@/client/components/hostedMeet/HostedMeetsList";
import { NewHostedMeetButton } from "@/client/components/hostedMeet/NewHostedMeetButton";
import { PubliclyListedMeetsList } from "@/client/components/hostedMeet/PubliclyListedMeetsList";
import { StandardContentLayout } from "@/client/components/Layout";
import { Card, CardContent } from "@/client/components/ui/Card";
import {
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/Tabs";
import { DynamicMetadata } from "@/utils/metadata";

const title = "Veranstaltungen";

export const generateMetadata: DynamicMetadata = async (_, parentMetadata) => {
  return {
    title: `${(await parentMetadata).title?.absolute} - ${title}`,
  };
};

const Page = () => {
  return (
    <StandardContentLayout title={`${title}`}>
      <AtomTabs defaultValue="hosted">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="public">Öffentliche</TabsTrigger>
          <TabsTrigger value="feed">Feed</TabsTrigger>
          <TabsTrigger value="hosted">Eigene</TabsTrigger>
        </TabsList>
        <TabsContent value="public">
          <Card>
            <CardContent>
              <ActionTitleBar title="Ausgeschriebene Veranstaltungen"></ActionTitleBar>
              <PubliclyListedMeetsList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="feed">
          <Card>
            <CardContent>
              <ActionTitleBar title="rettungssport.com"></ActionTitleBar>
              <FeedList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="hosted">
          <Card>
            <CardContent>
              <ActionTitleBar title="Eigene Veranstaltungen">
                <NewHostedMeetButton key="new" />
              </ActionTitleBar>
              <HostedMeetsList />
            </CardContent>
          </Card>
        </TabsContent>
      </AtomTabs>
    </StandardContentLayout>
  );
};

export default Page;
