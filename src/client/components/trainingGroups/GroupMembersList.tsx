import { api } from "@/utils/api";
import { format } from "date-fns";
import { genderString } from "../athletes/AthletesList";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

export const GroupMembersList = ({
  trainingGroupId,
  organizationId,
}: {
  trainingGroupId: string | null;
  organizationId: string;
}) => {
  const { data: trainingGroup } = api.trainingGroup.getById.useQuery(
    { id: trainingGroupId!, organizationId },
    {
      enabled: !!trainingGroupId,
    },
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Geburtsdatum</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainingGroup?.athletes.map((a) => {
          const athlete = a.athlete;
          return (
            <TableRow>
              <TableCell>{athlete.name}</TableCell>
              <TableCell>
                {genderString(athlete.gender)}{" "}
                {athlete.dateOfBirth
                  ? format(new Date(athlete.dateOfBirth), "dd.MM.yyyy")
                  : ""}
              </TableCell>
            </TableRow>
          );
        }) ?? null}
      </TableBody>
    </Table>
  );
};
