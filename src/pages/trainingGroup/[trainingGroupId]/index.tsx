import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { ActionTitleBar } from "@/client/components/general/ActionTitleBar";
import { GroupMembersDialog } from "@/client/components/trainingGroups/GroupMembersDialog";
import { GroupMembersList } from "@/client/components/trainingGroups/GroupMembersList";
import { TrainingGroupDetailsForm } from "@/client/components/trainingGroups/TrainingGroupDetailsForm";
import { NewTrainingSeriesDialog } from "@/client/components/trainingSeries/NewTrainingSeriesDialog";
import { TrainingSeriesList } from "@/client/components/trainingSeries/TrainingSeriesList";
import { TrainingSessionsList } from "@/client/components/trainingSession/TrainingSessionsList";
import { IconButton } from "@/client/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/Card";
import {
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/Tabs";
import { useStringQueryParam } from "@/client/hooks/useRouterQueryParam";
import { api } from "@/utils/api";
import { Tabs } from "@radix-ui/react-tabs";
import { Pen, Plus } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { z } from "zod";

const Page: NextPage = () => {
  const router = useRouter();
  const trainingGroupId = z
    .string()
    .nullish()
    .parse(router.query.trainingGroupId);

  const { data: trainingGroup } = api.trainingGroup.getById.useQuery(
    { id: trainingGroupId! },
    { enabled: !!trainingGroupId },
  );

  const { getValue: getTab, setValue: setTab } = useStringQueryParam("tab");

  return (
    <Layout title={trainingGroup?.name ?? "Group"}>
      <StandardContentLayout title={trainingGroup?.name}>
        {!!trainingGroupId && (
          <Tabs defaultValue="sessions" value={getTab()}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger onClick={() => setTab("details")} value="details">
                Details
              </TabsTrigger>
              <TabsTrigger onClick={() => setTab("sessions")} value="sessions">
                Einheiten
              </TabsTrigger>
              <TabsTrigger onClick={() => setTab("series")} value="series">
                Serien
              </TabsTrigger>
            </TabsList>
            <TabsContent value="details">
              <div className="flex flex-col gap-2">
                <Card>
                  <CardContent>
                    <TrainingGroupDetailsForm
                      trainingGroupId={trainingGroupId}
                    />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <ActionTitleBar title={"Mitglieder"}>
                        <GroupMembersDialog trainingGroupId={trainingGroupId}>
                          <IconButton icon={Pen} title="Add">
                            Hinzu/Ändern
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
                <CardContent>
                  <TrainingSessionsList trainingGroupId={trainingGroupId} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="series">
              <Card>
                <CardHeader>
                  <ActionTitleBar title={"Serien"}>
                    <NewTrainingSeriesDialog trainingGroupId={trainingGroupId}>
                      <IconButton icon={Plus} title="Add">
                        Neue Serie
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
        )}
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
