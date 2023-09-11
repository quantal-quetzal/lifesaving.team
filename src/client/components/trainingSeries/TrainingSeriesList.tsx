import { api } from "@/utils/api";
import { createReadableIntervalString } from "@/utils/repeats";
import { format } from "date-fns";
import { MoreVertical } from "lucide-react";
import { IconButton } from "../shadcn/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";
import { TrainingSeriesDropdownMenu } from "./TrainingSeriesDropdownMenu";

export const TrainingSeriesList = ({
  trainingGroupId,
}: {
  trainingGroupId: number;
}) => {
  const { data: trainingSeries } =
    api.trainingSeries.allTrainingSeries.useQuery({ trainingGroupId });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Starts/recurs</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainingSeries?.map((series) => {
          return (
            <TableRow key={`series_${series.id}`} className="cursor-pointer">
              <TableCell>
                <span>{series.name}</span>
                <br />
                {
                  <span className="text-muted-foreground">
                    {series.location && " in " + series.location}
                  </span>
                }
              </TableCell>
              <TableCell>
                {createReadableIntervalString(series)}
                <br />
                <span className="text-muted-foreground">
                  startet{" "}
                  {series.start
                    ? format(new Date(series.start), "eee, dd.MM.yyyy HH:mm") +
                      " Uhr"
                    : ""}
                </span>
              </TableCell>
              <TableCell>
                <TrainingSeriesDropdownMenu trainingSeriesId={series.id}>
                  <IconButton
                    variant="outline"
                    size="xs"
                    icon={MoreVertical}
                    title="Trainingsserien Optionen"
                  />
                </TrainingSeriesDropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
