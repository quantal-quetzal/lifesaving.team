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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/shadcn/Tabs";
import { TrainingSessionAttendanceDialog } from "@/client/components/trainingSession/TrainingSessionAttendanceDialog";
import { TrainingSessionAttendanceList } from "@/client/components/trainingSession/TrainingSessionAttendanceList";
import { TrainingSessionDetailsForm } from "@/client/components/trainingSession/TrainingSessionDetailsForm";
import { TrainingSessionPlanForm } from "@/client/components/trainingSession/TrainingSessionPlanForm";
import { api } from "@/utils/api";
import { Pen } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Home: NextPage = () => {
  const router = useRouter();
  const trainingSessionId = Number(router.query.trainingSessionId);

  const { data: trainingSession } = api.trainingSession.getById.useQuery(
    { id: trainingSessionId! },
    { enabled: !!trainingSessionId }
  );

  return (
    <Layout title={trainingSession?.name ?? "Session"}>
      <StandardContentLayout title="Training Session">
        <ActionTitleBar title={trainingSession?.name ?? ""} />
        <Tabs defaultValue="plan">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="plan">Plan</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
          </TabsList>
          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Plan</CardTitle>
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
                <CardTitle>Plan</CardTitle>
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
                <ActionTitleBar title={"Attendance"}>
                  <TrainingSessionAttendanceDialog
                    trainingSessionId={trainingSessionId}
                  >
                    <IconButton icon={Pen} title="Update">
                      Update Attendance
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
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
