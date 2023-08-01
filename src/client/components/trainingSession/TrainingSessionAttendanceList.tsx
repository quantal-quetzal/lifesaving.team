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
} from "../shadcn/Table";

export const TrainingSessionAttendanceList = ({
  trainingSessionId,
}: {
  trainingSessionId: number | null;
}) => {
  const { data: trainingSession } = api.trainingSession.getById.useQuery(
    { id: trainingSessionId! },
    { enabled: !!trainingSessionId, staleTime: Infinity }
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Date of Birth</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainingSession?.attendance.map((attendance) => {
          return (
            <TableRow>
              <TableCell>{attendance.athlete.name}</TableCell>
              <TableCell>
                {genderString(attendance.athlete.gender)}{" "}
                {attendance.athlete.dateOfBirth
                  ? format(
                      new Date(attendance.athlete.dateOfBirth),
                      "dd.MM.yyyy"
                    )
                  : ""}
              </TableCell>
            </TableRow>
          );
        }) ?? null}
      </TableBody>
    </Table>
  );
};
