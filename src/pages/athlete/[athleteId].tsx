import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { AthleteContactList } from "@/client/components/athletes/AthleteContactList";
import { AthleteDetailsForm } from "@/client/components/athletes/AthleteDetailsForm";
import { AthleteDropdownMenu } from "@/client/components/athletes/AthleteDropdownMenu";
import { AthletePassportPhoto } from "@/client/components/athletes/AthletePassportPhoto";
import { CertificatesList } from "@/client/components/athletes/CertificatesList";
import { PerformanceList } from "@/client/components/athletes/PerformanceList";
import { SignedDocumentsList } from "@/client/components/athletes/SignedDocumentsList";
import { IconButton } from "@/client/components/ui/Button";
import { Card, CardContent } from "@/client/components/ui/Card";
import { Input } from "@/client/components/ui/Input";
import { Separator } from "@/client/components/ui/Separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/Tabs";
import { useStringQueryParam } from "@/client/hooks/useRouterQueryParam";
import { api } from "@/utils/api";
import { MoreVertical } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { z } from "zod";

const Home: NextPage = () => {
  const router = useRouter();
  const athleteId = z.string().nullish().parse(router.query.athleteId);
  const tab = useStringQueryParam("tab");
  const filter = useStringQueryParam("filter");

  const { data: athlete } = api.athlete.getById.useQuery(
    { id: athleteId! },
    { enabled: !!athleteId },
  );

  return (
    <Layout title={athlete?.name ?? "Athlete"}>
      <StandardContentLayout
        title={athlete?.name}
        actions={[
          <AthleteDropdownMenu
            athleteId={athleteId ?? undefined}
            key={athleteId}
          >
            <IconButton
              variant={"outline"}
              icon={MoreVertical}
              title="Options"
              size={"xs"}
            />
          </AthleteDropdownMenu>,
        ]}
      >
        {!!athleteId && (
          <Tabs defaultValue="details" value={tab.getValue()}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger
                value="details"
                onClick={(e) => {
                  tab.setValue("details");
                }}
              >
                Details
              </TabsTrigger>
              <TabsTrigger
                value="contact"
                onClick={(e) => {
                  tab.setValue("contact");
                }}
              >
                Kontakte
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
                <CardContent>
                  <div className="flex flex-col md:grid md:grid-cols-2 gap-5">
                    <div className="flex flex-col">
                      <div className="self-center">
                        <AthletePassportPhoto id={athleteId} />
                      </div>
                      <AthleteDetailsForm id={athleteId} />
                    </div>
                    <Separator className="md:hidden" />
                    <div><CertificatesList athleteId={athleteId} /><SignedDocumentsList athleteId={athleteId} /></div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="contact">
              <Card>
                <CardContent>
                  <AthleteContactList athleteId={athleteId} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="performances">
              <Card>
                <CardContent>
                  <Input
                    type="search"
                    placeholder="Suchen"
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
        )}
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
