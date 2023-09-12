import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { AthletesList } from "@/client/components/athletes/AthletesList";
import { NiceNewAthleteDialog } from "@/client/components/athletes/NewAthleteDialog";
import { IconButton } from "@/client/components/shadcn/Button";
import { Input } from "@/client/components/shadcn/Input";
import { Label } from "@/client/components/shadcn/Label";
import { Switch } from "@/client/components/shadcn/Switch";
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
    <Layout title="Athletes">
      <StandardContentLayout
        title="Athletes"
        actions={[
          <div className="flex flex-col gap-1 justify-center items-start">
            <Label>Show archived</Label>
            <Switch
              className="scale-90"
              checked={!!showArchived.getValue()}
              onCheckedChange={(v) => showArchived.setValue(v)}
            />
          </div>,
          <IconButton
            key="athlete_create"
            icon={Plus}
            title="Add"
            onClick={() => NiceModal.show(NiceNewAthleteDialog)}
          >
            Add
          </IconButton>,
        ]}
      >
        <div className="flex flex-col gap-5">
          <Input
            type="search"
            placeholder="Search athletes by name or date of birth"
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
