import { RouterOutputs, api } from "@/utils/api";
import { format } from "date-fns";
import { useRouter } from "next/router";
import { MouseEventHandler } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const TrainingSessionsList = ({
  trainingGroupId,
}: {
  trainingGroupId: number | null;
}) => {
  const router = useRouter();

  const { data: trainingSessions } =
    api.trainingSession.allTrainingSessions.useQuery(
      {
        max: 10,
        trainingGroupId: trainingGroupId!,
      },
      { enabled: !!trainingGroupId }
    );

  const context = api.useContext();
  const { mutateAsync: createTrainingSession } =
    api.trainingSession.create.useMutation({
      onSuccess: () => {
        context.trainingSession.invalidate();
        context.trainingSeries.invalidate();
      },
    });

  type TrainingSession =
    RouterOutputs["trainingSession"]["allTrainingSessions"][number];

  const clickOnNewTainingSession =
    (
      trainingSession: TrainingSession
    ): MouseEventHandler<HTMLTableRowElement> =>
    async () => {
      if (trainingGroupId) {
        const createdTrainingSession = await createTrainingSession({
          ...trainingSession,
          trainingGroupId,
        });
        router.push(
          `/trainingGroup/${trainingGroupId}/trainingSession/${createdTrainingSession.id}`
        );
      }
    };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Location</TableHead>
          <TableHead>Start</TableHead>
          <TableHead className="hidden md:table-cell">Duration</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainingSessions?.map((trainingSession) => {
          return (
            <TableRow
              key={`session_${trainingSession.id}`}
              onClick={clickOnNewTainingSession(trainingSession)}
              className="cursor-pointer"
            >
              <TableCell className="text-blue-500">
                {trainingSession.name}
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {trainingSession.location}
              </TableCell>
              <TableCell className="">
                {trainingSession.start
                  ? format(
                      new Date(trainingSession.start),
                      "eee, dd.MM.yyyy, HH.mm"
                    ) + " Uhr"
                  : ""}
                <br />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {trainingSession.durationMinutes} min.
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
