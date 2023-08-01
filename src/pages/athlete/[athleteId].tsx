import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { AthleteDetailsForm } from "@/client/components/athletes/AthleteDetailsForm";
import { AthleteDropdownMenu } from "@/client/components/athletes/AthleteDropdownMenu";
import { AthletePassportPhoto } from "@/client/components/athletes/AthletePassportPhoto";
import { CertificatesList } from "@/client/components/athletes/CertificatesList";
import { PerformanceList } from "@/client/components/athletes/PerformanceList";
import { IconButton } from "@/client/components/shadcn/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/shadcn/Card";
import { Input } from "@/client/components/shadcn/Input";
import { Separator } from "@/client/components/shadcn/Separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/shadcn/Tabs";
import { useStringQueryParam } from "@/client/hooks/useRouterQueryParam";
import { api } from "@/utils/api";
import { MoreVertical } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Home: NextPage = () => {
  const router = useRouter();
  const athleteId = Number(router.query.athleteId);
  const tab = useStringQueryParam("tab");
  const filter = useStringQueryParam("filter");

  const { data: athlete } = api.athlete.getById.useQuery(
    { id: athleteId! },
    { enabled: !!athleteId }
  );

  return (
    <Layout title={athlete?.name ?? "Athlete"}>
      <StandardContentLayout
        title={athlete?.name}
        actions={[
          <AthleteDropdownMenu athleteId={athleteId}>
            <IconButton
              variant={"outline"}
              icon={MoreVertical}
              title="Options"
              size={"xs"}
            />
          </AthleteDropdownMenu>,
        ]}
      >
        <Tabs defaultValue="details" value={tab.getValue()}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="details"
              onClick={(e) => {
                tab.setValue("details");
              }}
            >
              Details
            </TabsTrigger>
            <TabsTrigger
              value="performances"
              onClick={(e) => {
                tab.setValue("performances");
              }}
            >
              Performances
            </TabsTrigger>
          </TabsList>
          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:grid md:grid-cols-2 gap-5">
                  <div className="flex flex-col">
                    <div className="self-center">
                      <AthletePassportPhoto id={athleteId} />
                    </div>
                    <AthleteDetailsForm id={athleteId} />
                  </div>
                  <Separator className="md:hidden" />
                  <CertificatesList athleteId={athleteId} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="performances">
            <Card>
              <CardHeader>
                <CardTitle>Performances</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="search"
                  placeholder="Search performances"
                  value={filter.getValue()}
                  onChange={(e) => filter.setValue(e.currentTarget.value)}
                />
                <PerformanceList
                  filter={filter.getValue()}
                  athleteId={athleteId}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
