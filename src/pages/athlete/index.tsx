import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { AthletesList } from "@/client/components/athletes/AthletesList";
import { NiceNewAthleteDialog } from "@/client/components/athletes/NewAthleteDialog";
import { IconButton } from "@/client/components/ui/Button";
import { Input } from "@/client/components/ui/Input";
import { Label } from "@/client/components/ui/Label";
import { Switch } from "@/client/components/ui/Switch";
import {
  useBooleanQueryParam,
  useStringQueryParam,
} from "@/client/hooks/useRouterQueryParam";
import NiceModal from "@ebay/nice-modal-react";
import { Plus } from "lucide-react";
import { type NextPage } from "next";

const Home: NextPage = () => {
  const showArchived = useBooleanQueryParam("showArchived");
  const filter = useStringQueryParam("filter");

  return (
    <Layout title="Athleten">
      <StandardContentLayout
        title="Athleten"
        actions={[
          <div
            className="flex flex-col gap-1 justify-center items-start"
            key="archivierte_anz"
          >
            <Label>archivierte anz.</Label>
            <Switch
              className="scale-90"
              checked={!!showArchived.getValue()}
              onCheckedChange={(v) => showArchived.setValue(v)}
            />
          </div>,
          <IconButton
            key="athlete_create"
            icon={Plus}
            title="Neu"
            onClick={() => NiceModal.show(NiceNewAthleteDialog)}
          >
            Neu
          </IconButton>,
        ]}
      >
        <div className="flex flex-col gap-5">
          <Input
            type="search"
            placeholder="Nach Namen oder Geburtsdatum durchsuchen"
            value={filter.getValue()}
            onChange={(e) => filter.setValue(e.currentTarget.value)}
          />
          <AthletesList
            showArchived={showArchived.getValue()}
            filter={filter.getValue()}
          />
        </div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
