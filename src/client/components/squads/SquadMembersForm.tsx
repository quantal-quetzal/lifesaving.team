import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormField } from "../ui/Form";
import { Switch } from "../ui/Switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

const formSchema = z.object({
  selectedAthleteIds: z.array(z.bigint()),
});

export const SquadMembersForm = ({
  squadId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  squadId: bigint | null;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useUtils();

  const { data: squad } = api.competition.getCompetitionSquadById.useQuery(
    { id: squadId! },
    { enabled: !!squadId, staleTime: Infinity },
  );
  const { mutateAsync: updateCompetitionSquad } =
    api.competition.updateCompetitionSquad.useMutation({
      onSettled: () =>
        utils.competition.getCompetitionSquadById.invalidate({
          id: squadId ?? undefined,
        }),
    });

  const { data: allAthletes } = api.athlete.allAthletes.useQuery();
  const [allAthletesSorted, setAllAthletesSorted] =
    useState<typeof allAthletes>();
  useEffect(() => {
    if (allAthletes) {
      const sortedAthletes = [...allAthletes].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      setAllAthletesSorted(sortedAthletes);
    }
  }, [allAthletes]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      selectedAthleteIds: [],
    },
    values: {
      selectedAthleteIds: squad?.athletes.map((a) => a.id) ?? [],
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      if (squadId) {
        await updateCompetitionSquad({
          id: squadId,
          athleteIds: values.selectedAthleteIds,
        });

        if (afterSuccessfulSubmit) afterSuccessfulSubmit();
      }
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <form id="SquadMembersForm" onSubmit={form.handleSubmit(onSubmit)}>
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
                    <TableHead>Geburtsdatum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!!selectedAthleteIds.length && (
                    <TableRow id="separator_1">
                      <TableCell
                        colSpan={3}
                        className="h-1 bg-muted text-center md:p-2 font-bold"
                      >
                        Teilnehmer
                      </TableCell>
                    </TableRow>
                  )}
                  {allAthletesSorted?.map((athlete) => {
                    if (!selectedAthleteIds.includes(athlete.id)) return null;
                    return (
                      <TableRow key={`active_athlete_${athlete.id}`}>
                        <TableCell>
                          <Switch
                            checked
                            onClick={() =>
                              field.onChange(
                                selectedAthleteIds.filter(
                                  (id) => id !== athlete.id,
                                ),
                              )
                            }
                          />
                        </TableCell>
                        <TableCell>{athlete.name}</TableCell>
                        <TableCell>
                          {athlete.dateOfBirth
                            ? format(
                                new Date(athlete.dateOfBirth),
                                "dd.MM.yyyy",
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
                        ? "Andere Athleten"
                        : "Alle Athleten"}
                    </TableCell>
                  </TableRow>
                  {allAthletesSorted?.map((athlete) => {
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
                        <TableCell>
                          <span className="">{athlete.name}</span>
                        </TableCell>
                        <TableCell>
                          {athlete.dateOfBirth
                            ? format(
                                new Date(athlete.dateOfBirth),
                                "dd.MM.yyyy",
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
