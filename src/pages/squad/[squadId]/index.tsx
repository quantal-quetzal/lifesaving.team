import Layout, { StandardContentLayout } from "@/client/components/Layout";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/Table";
import { api } from "@/utils/api";
import { Checkbox } from "@radix-ui/react-checkbox";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useState } from "react";

const Page: NextPage = () => {
  const router = useRouter();
  const squadId = Number(router.query.squadId);
  const { data: squad } = api.competition.getCompetitionSquadById.useQuery({
    id: squadId,
  });

  const [selected, setSelected] = useState<number[]>([]);
  const allSelected = squad?.athletes?.every((athlete) =>
    selected.includes(athlete.athlete.id)
  );
  const setAllSelected = () => {
    if (allSelected) setSelected([]);
    else
      setSelected(squad?.athletes?.map((athlete) => athlete.athlete.id) ?? []);
  };

  return (
    <Layout title={`${squad?.name ?? "Kader"}`}>
      <StandardContentLayout title={`${squad?.name ?? "Kader"}`}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <div className="flex justify-center items-center h-full">
                  <Checkbox
                    onClick={(e) => {
                      e.stopPropagation();
                      setAllSelected();
                    }}
                    checked={allSelected}
                    className=""
                  />
                </div>
              </TableHead>
              <TableHead>Athlete</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody></TableBody>
        </Table>
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
