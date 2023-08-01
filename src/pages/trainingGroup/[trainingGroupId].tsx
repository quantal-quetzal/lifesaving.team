import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { ActionTitleBar } from "@/client/components/general/ActionTitleBar";
import { IconButton } from "@/client/components/shadcn/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/shadcn/Card";
import {
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/shadcn/Tabs";
import { GroupMembersDialog } from "@/client/components/trainingGroups/GroupMembersDialog";
import { GroupMembersList } from "@/client/components/trainingGroups/GroupMembersList";
import { TrainingGroupDetailsForm } from "@/client/components/trainingGroups/TrainingGroupDetailsForm";
import { NewTrainingSeriesDialog } from "@/client/components/trainingSeries/NewTrainingSeriesDialog";
import { TrainingSeriesList } from "@/client/components/trainingSeries/TrainingSeriesList";
import { TrainingSessionsList } from "@/client/components/trainingSession/TrainingSessionsList";
import { api } from "@/utils/api";
import { Tabs } from "@radix-ui/react-tabs";
import { Pen, Plus } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Page: NextPage = () => {
  const router = useRouter();
  const trainingGroupId = Number(router.query.trainingGroupId);

  const { data: trainingGroup } = api.trainingGroup.getById.useQuery(
    { id: trainingGroupId! },
    { enabled: !!trainingGroupId }
  );

  return (
    <Layout title={trainingGroup?.name ?? "Group"}>
      <StandardContentLayout title="Training Group">
        <ActionTitleBar title={trainingGroup?.name} />
        <Tabs defaultValue="sessions">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details/Members</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="series">Series</TabsTrigger>
          </TabsList>
          <TabsContent value="details">
            <div className="flex flex-col gap-2">
              <Card>
                <CardHeader>
                  <ActionTitleBar title="Details"></ActionTitleBar>
                </CardHeader>
                <CardContent>
                  <TrainingGroupDetailsForm trainingGroupId={trainingGroupId} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <ActionTitleBar title={"Group Members"}>
                      <GroupMembersDialog trainingGroupId={trainingGroupId}>
                        <IconButton icon={Pen} title="Add">
                          Add/Update Members
                        </IconButton>
                      </GroupMembersDialog>
                    </ActionTitleBar>
                  </CardTitle>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent>
                  <GroupMembersList trainingGroupId={trainingGroupId} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="sessions">
            <Card>
              <CardHeader>
                <CardTitle>Training Sessions</CardTitle>
                <CardDescription></CardDescription>
              </CardHeader>
              <CardContent>
                <TrainingSessionsList trainingGroupId={trainingGroupId} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="series">
            <Card>
              <CardHeader>
                <ActionTitleBar title={"Training Series"}>
                  <NewTrainingSeriesDialog trainingGroupId={trainingGroupId}>
                    <IconButton icon={Plus} title="Add">
                      Add Series
                    </IconButton>
                  </NewTrainingSeriesDialog>
                </ActionTitleBar>
              </CardHeader>
              <CardContent>
                <TrainingSeriesList trainingGroupId={trainingGroupId} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
