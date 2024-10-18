import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { ActionTitleBar } from "@/client/components/general/ActionTitleBar";
import { TrainingSessionAttendanceDialog } from "@/client/components/trainingSession/TrainingSessionAttendanceDialog";
import { TrainingSessionAttendanceList } from "@/client/components/trainingSession/TrainingSessionAttendanceList";
import { TrainingSessionDetailsForm } from "@/client/components/trainingSession/TrainingSessionDetailsForm";
import { TrainingSessionPlanForm } from "@/client/components/trainingSession/TrainingSessionPlanForm";
import { IconButton } from "@/client/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/client/components/ui/Card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/Tabs";
import { api } from "@/utils/api";
import { Pen } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { z } from "zod";

const Home: NextPage = () => {
  const router = useRouter();
  const trainingSessionId = z
    .string()
    .nullish()
    .parse(router.query.trainingSessionId);

  const { data: trainingSession } = api.trainingSession.getById.useQuery(
    { id: trainingSessionId! },
    { enabled: !!trainingSessionId },
  );

  const title = trainingSession?.name ?? "Einheit";

  return (
    <Layout title={title}>
      <StandardContentLayout title={title}>
        {!!trainingSessionId && (
          <Tabs defaultValue="attendance">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="plan">Plan</TabsTrigger>
              <TabsTrigger value="attendance">Anwesenheit</TabsTrigger>
            </TabsList>
            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <ActionTitleBar title={"Details"}></ActionTitleBar>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent>
                  <TrainingSessionDetailsForm id={trainingSessionId} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="plan">
              <Card>
                <CardHeader>
                  <ActionTitleBar title={"Plan"}></ActionTitleBar>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent>
                  <TrainingSessionPlanForm id={trainingSessionId} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="attendance">
              <Card>
                <CardHeader>
                  <ActionTitleBar title={"Anwesenheit"}>
                    <TrainingSessionAttendanceDialog
                      trainingSessionId={trainingSessionId}
                    >
                      <IconButton icon={Pen} title="Update">
                        Hinzu/Ändern
                      </IconButton>
                    </TrainingSessionAttendanceDialog>
                  </ActionTitleBar>
                </CardHeader>
                <CardContent>
                  <TrainingSessionAttendanceList
                    trainingSessionId={trainingSessionId}
                  ></TrainingSessionAttendanceList>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
