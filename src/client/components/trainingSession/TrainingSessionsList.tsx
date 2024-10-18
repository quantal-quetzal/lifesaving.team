import { RouterOutputs, api } from "@/utils/api";
import { format } from "date-fns";
import { atom, useAtom } from "jotai";
import { ArrowRightToLine, Check } from "lucide-react";
import { useRouter } from "next/router";
import { MouseEventHandler } from "react";
import { Badge } from "../ui/Badge";
import { Label } from "../ui/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

const showSessionsForPastDaysAtom = atom(8);

const getTime = (date: Date): "past" | "today" | "future" => {
  const givenDateString = date.toISOString().slice(0, 10);
  const todayDateString = new Date().toISOString().slice(0, 10);
  return givenDateString < todayDateString
    ? "past"
    : givenDateString > todayDateString
      ? "future"
      : "today";
};

const nextUp = <T extends { start: Date }>(date: T, all: T[]): boolean => {
  const today = new Date();
  // Sort the events by their start dates
  const sortedEvents = [...all].sort(
    (a, b) => a.start.getTime() - b.start.getTime(),
  );
  // Find the first future event
  const nextItem = sortedEvents.find((item) => item.start > today);
  // Check if the given date is the next event
  return nextItem ? nextItem === date : false;
};

const lastOne = <T extends { start: Date }>(date: T, all: T[]): boolean => {
  const today = new Date();
  // Sort the events by their start dates in reverse order
  const sortedEvents = [...all].sort(
    (a, b) => b.start.getTime() - a.start.getTime(),
  );
  // Find the first past event
  const lastItem = sortedEvents.find((item) => item.start < today);
  // Check if the given date is the last event
  return lastItem ? lastItem === date : false;
};

export const TrainingSessionsList = ({
  trainingGroupId,
}: {
  trainingGroupId: string | null;
}) => {
  const router = useRouter();
  const [showSessionsForPastDays, setShowSessionsForPastDays] = useAtom(
    showSessionsForPastDaysAtom,
  );

  const { data: trainingSessions } =
    api.trainingSession.allTrainingSessions.useQuery(
      {
        max: 10,
        trainingGroupId: trainingGroupId!,
        pastDays: showSessionsForPastDays,
      },
      { enabled: !!trainingGroupId },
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
      trainingSession: TrainingSession,
    ): MouseEventHandler<HTMLTableRowElement> =>
    async () => {
      if (trainingGroupId) {
        const createdTrainingSession = await createTrainingSession({
          ...trainingSession,
          trainingGroupId,
        });
        router.push(
          `/trainingGroup/${trainingGroupId}/trainingSession/${createdTrainingSession.id}`,
        );
      }
    };

  return (
    <div>
      <div className="py-5">
        <Label>Vergangene Einheiten anzeigen</Label>
        <Select
          onValueChange={(v) => setShowSessionsForPastDays(Number(v))}
          value={showSessionsForPastDays + ""}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={"8"}>Eine Woche</SelectItem>
              <SelectItem value={"30"}>Ein Monat</SelectItem>
              <SelectItem value={"60"}>Zwei Monate</SelectItem>
              <SelectItem value={"180"}>Halbes Jahr</SelectItem>
              <SelectItem value={"360"}>Ein Jahr</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="">Name</TableHead>
            <TableHead className="hidden md:table-cell">Location</TableHead>
            <TableHead className="hidden md:table-cell">Start</TableHead>
            <TableHead className="hidden md:table-cell">Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trainingSessions?.map((trainingSession) => {
            const relativeTime = getTime(trainingSession.start);
            const next =
              relativeTime !== "today" &&
              nextUp(trainingSession, trainingSessions);
            const last = lastOne(trainingSession, trainingSessions);

            return (
              <TableRow
                key={`session_${trainingSession.id}`}
                onClick={clickOnNewTainingSession(trainingSession)}
                className="cursor-pointer"
              >
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="text-blue-500">
                      {trainingSession.name}
                    </span>
                    <span className="block md:hidden">
                      {trainingSession.start
                        ? format(
                            new Date(trainingSession.start),
                            "eee, dd.MM.yyyy, HH:mm",
                          ) + " Uhr"
                        : ""}
                    </span>
                    <div className="flex gap-0.5">
                      {relativeTime === "today" && <Badge>heute</Badge>}
                      {!!trainingSession.plan && (
                        <Badge variant="outline">
                          Plan
                          <Check className="w-3 h-3 ml-1" />
                        </Badge>
                      )}
                      {!!trainingSession.attendance.length && (
                        <Badge variant="outline">{`${trainingSession.attendance.length} TN`}</Badge>
                      )}
                      {!!next && (
                        <Badge variant="secondary">
                          Nächste
                          <ArrowRightToLine className="w-3 h-3 ml-1" />
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {trainingSession.location}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {trainingSession.start
                    ? format(
                        new Date(trainingSession.start),
                        "eee, dd.MM.yyyy, HH:mm",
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
    </div>
  );
};
