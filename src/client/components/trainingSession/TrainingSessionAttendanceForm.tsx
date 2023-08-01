import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { genderString } from "../athletes/AthletesList";
import { Form, FormField } from "../shadcn/Form";
import { Switch } from "../shadcn/Switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

const formSchema = z.object({
  selectedAthleteIds: z.array(z.number()),
});

export const TrainingSessionAttendanceForm = ({
  trainingSessionId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  trainingSessionId: number | null;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useContext();
  const { mutateAsync: updateTrainingSession } =
    api.trainingSession.update.useMutation({
      onSuccess: () =>
        utils.trainingSession.getById.invalidate({
          id: trainingSessionId ?? undefined,
        }),
    });

  const { data: trainingSession } = api.trainingSession.getById.useQuery(
    { id: trainingSessionId! },
    { enabled: !!trainingSessionId, staleTime: Infinity }
  );
  const { data: trainingGroup } = api.trainingGroup.getById.useQuery(
    { id: trainingSession?.trainingGroupId! },
    { enabled: !!trainingSession?.trainingGroupId, staleTime: Infinity }
  );
  const { data: allAthletes } = api.athlete.allAthletes.useQuery();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      selectedAthleteIds: [],
    },
    values: {
      selectedAthleteIds:
        trainingSession?.attendance.map((a) => a.athleteId) ?? [],
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      if (trainingSessionId) {
        await updateTrainingSession({
          id: trainingSessionId,
          attendingAthleteIds: values.selectedAthleteIds,
        });

        if (afterSuccessfulSubmit) afterSuccessfulSubmit();
      }
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <form
        id="TrainingSessionAttendanceForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="selectedAthleteIds"
          render={({ field }) => {
            const selectedAthleteIds = Array.isArray(field.value)
              ? field.value
              : [];
            return (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead></TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Date of Birth</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!!selectedAthleteIds.length && (
                    <TableRow id="separator_1">
                      <TableCell
                        colSpan={3}
                        className="h-1 bg-muted text-center md:p-2 font-bold"
                      >
                        Athletes attending this session
                      </TableCell>
                    </TableRow>
                  )}
                  {allAthletes?.map((athlete) => {
                    if (!selectedAthleteIds.includes(athlete.id)) return null;
                    return (
                      <TableRow key={`active_athlete_${athlete.id}`}>
                        <TableCell>
                          <Switch
                            checked
                            onClick={() =>
                              field.onChange(
                                selectedAthleteIds.filter(
                                  (id) => id !== athlete.id
                                )
                              )
                            }
                          />
                        </TableCell>
                        <TableCell>{athlete.name}</TableCell>
                        <TableCell>
                          {genderString(athlete.gender)}{" "}
                          {athlete.dateOfBirth
                            ? format(
                                new Date(athlete.dateOfBirth),
                                "dd.MM.yyyy"
                              )
                            : ""}
                        </TableCell>
                      </TableRow>
                    );
                  }) ?? null}
                  <TableRow id="separator_2">
                    <TableCell
                      colSpan={3}
                      className="h-1 bg-muted text-center md:p-2 font-bold"
                    >
                      {selectedAthleteIds.length
                        ? "Other athletes"
                        : "All athletes"}
                    </TableCell>
                  </TableRow>
                  {allAthletes?.map((athlete) => {
                    if (selectedAthleteIds.includes(athlete.id)) return null;
                    return (
                      <TableRow key={`other_athlete_${athlete.id}`}>
                        <TableCell>
                          <Switch
                            onClick={() =>
                              field.onChange([
                                ...selectedAthleteIds,
                                athlete.id,
                              ])
                            }
                          />
                        </TableCell>
                        <TableCell>{athlete.name}</TableCell>
                        <TableCell>
                          {genderString(athlete.gender)}{" "}
                          {athlete.dateOfBirth
                            ? format(
                                new Date(athlete.dateOfBirth),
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
          }}
        />
      </form>
    </Form>
  );
};
